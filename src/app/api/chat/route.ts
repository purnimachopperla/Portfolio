import { z } from "zod";
import { buildSystemPrompt } from "@/lib/chat-context";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(2000),
      })
    )
    .min(1)
    .max(20),
});

export async function POST(req: Request) {
  // Rate limit: 20 messages / 5 min / IP.
  const ip = getClientIp(req);
  const rl = rateLimit(`chat:${ip}`, { limit: 20, windowMs: 5 * 60 * 1000 });
  if (!rl.ok) {
    return json({ error: "You're sending messages too quickly. Please pause a moment." }, 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "Invalid message format." }, 400);
  }

  const apiKey = process.env.NVIDIA_NIM_API_KEY;
  const baseUrl =
    process.env.NVIDIA_NIM_BASE_URL || "https://integrate.api.nvidia.com/v1";
  const model =
    process.env.NVIDIA_NIM_MODEL || "nvidia/nemotron-3-super-120b-a12b";

  if (!apiKey) {
    return json(
      { error: "The chat assistant isn't configured yet. Please use the contact form." },
      503
    );
  }

  const messages = [
    { role: "system", content: buildSystemPrompt() },
    ...parsed.data.messages,
  ];

  // Abort a hung upstream rather than leaving the widget spinning forever.
  const timeout = AbortSignal.timeout(45_000);

  let upstream: Response;
  try {
    upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      signal: timeout,
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        top_p: 0.9,
        max_tokens: 1600,
        // Nemotron is a reasoning model: by default it streams a long
        // `reasoning_content` pass before any visible `content`. With the full
        // grounding prompt attached that pass alone ate the whole token
        // budget, so `delta.content` never arrived — the visitor watched an
        // empty bubble for ~30s and then got nothing. Turning thinking off
        // makes it answer directly, which is the right mode for short factual
        // questions about a CV anyway.
        chat_template_kwargs: { thinking: false },
        stream: true,
      }),
    });
  } catch {
    return json({ error: "Couldn't reach the assistant. Please try again." }, 502);
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    console.error("[chat] NIM error:", upstream.status, detail);
    return json({ error: "The assistant is unavailable right now." }, 502);
  }

  // Transform the upstream SSE stream into a plain text token stream that the
  // client reads incrementally. This keeps the API key server-side.
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const FALLBACK =
    "Sorry — I couldn't put an answer together for that one. Try rephrasing it, " +
    "or use the contact form and Purnima will reply personally.";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader();
      let buffer = "";
      let emitted = 0;

      // A 200 that streams zero bytes renders as a silent empty bubble, which
      // reads as "broken" rather than "failed". Whatever happens upstream, the
      // visitor always gets words back.
      const finish = () => {
        if (emitted === 0) controller.enqueue(encoder.encode(FALLBACK));
        controller.close();
      };

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() || ""; // keep incomplete line

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const data = trimmed.slice(5).trim();
            if (data === "[DONE]") {
              finish();
              return;
            }
            try {
              const parsedChunk = JSON.parse(data);
              const token = parsedChunk?.choices?.[0]?.delta?.content;
              if (token) {
                emitted += token.length;
                controller.enqueue(encoder.encode(token));
              }
            } catch {
              // ignore keep-alives / non-JSON lines
            }
          }
        }
        finish();
      } catch (err) {
        // Mid-stream failure: if the visitor already has partial text, end
        // cleanly with a note rather than tearing the response down.
        if (emitted > 0) {
          controller.enqueue(encoder.encode("\n\n(The reply was cut short.)"));
          controller.close();
        } else {
          controller.error(err);
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}

function json(data: unknown, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

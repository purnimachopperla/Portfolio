import { z } from "zod";
import { buildSystemPrompt } from "@/lib/chat-context";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { readJson } from "@/lib/read-json";

export const runtime = "nodejs";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(2000),
      })
    )
    .min(1)
    .max(20),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = rateLimit(`chat:${ip}`, { limit: 20, windowMs: 5 * 60 * 1000 });
  if (!limit.ok) {
    return json({ error: "You're sending messages too quickly. Please pause a moment." }, 429);
  }

  const body = await readJson(req, 200_000);
  if (!body.ok) {
    return json(
      { error: body.status === 413 ? "The message is too large." : "Invalid request." },
      body.status
    );
  }
  const parsed = schema.safeParse(body.value);
  if (!parsed.success) return json({ error: "Invalid message format." }, 400);

  const apiKey = process.env.NVIDIA_NIM_API_KEY;
  const baseUrl = (process.env.NVIDIA_NIM_BASE_URL || "https://integrate.api.nvidia.com/v1").replace(/\/$/, "");
  const model = process.env.NVIDIA_NIM_MODEL || "nvidia/nemotron-3-super-120b-a12b";
  if (!apiKey) {
    return json(
      { error: "The chat assistant isn't configured yet. Please use the contact form." },
      503
    );
  }

  const abortController = new AbortController();
  const abortForClient = () => abortController.abort();
  if (req.signal.aborted) abortForClient();
  else req.signal.addEventListener("abort", abortForClient, { once: true });
  const timeout = setTimeout(() => abortController.abort(), 45_000);
  const cleanup = () => {
    clearTimeout(timeout);
    req.signal.removeEventListener("abort", abortForClient);
  };

  let upstream: Response;
  try {
    upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      signal: abortController.signal,
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: buildSystemPrompt() },
          ...parsed.data.messages,
        ],
        temperature: 0.4,
        top_p: 0.9,
        max_tokens: 1600,
        chat_template_kwargs: { thinking: false },
        stream: true,
      }),
    });
  } catch {
    cleanup();
    return json({ error: "Couldn't reach the assistant. Please try again." }, 502);
  }

  if (!upstream.ok || !upstream.body) {
    cleanup();
    const detail = (await upstream.text().catch(() => "")).slice(0, 2000);
    console.error("[chat] NIM error:", upstream.status, detail);
    return json({ error: "The assistant is unavailable right now." }, 502);
  }

  const upstreamBody = upstream.body;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const fallback =
    "Sorry — I couldn't put an answer together for that one. Try rephrasing it, " +
    "or use the contact form and Purnima will reply personally.";
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  let cancelled = false;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      reader = upstreamBody.getReader();
      let buffer = "";
      let emitted = 0;
      let finished = false;

      const finish = () => {
        if (finished) return;
        finished = true;
        if (emitted === 0) controller.enqueue(encoder.encode(fallback));
        cleanup();
        controller.close();
      };
      const consumeLine = (line: string) => {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) return false;
        const data = trimmed.slice(5).trim();
        if (data === "[DONE]") return true;
        try {
          const chunk = JSON.parse(data);
          const token = chunk?.choices?.[0]?.delta?.content;
          if (typeof token === "string" && token.length > 0) {
            emitted += token.length;
            controller.enqueue(encoder.encode(token));
          }
        } catch {
          // Ignore keep-alives and malformed SSE events.
        }
        return false;
      };

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (consumeLine(line)) {
              finish();
              return;
            }
          }
        }
        buffer += decoder.decode();
        if (buffer.trim() && consumeLine(buffer)) {
          finish();
          return;
        }
        finish();
      } catch (error) {
        cleanup();
        if (cancelled) return;
        if (emitted > 0) {
          controller.enqueue(encoder.encode("\n\n(The reply was cut short.)"));
          controller.close();
        } else {
          controller.error(error);
        }
      }
    },
    cancel() {
      cancelled = true;
      cleanup();
      abortController.abort();
      void reader?.cancel().catch(() => undefined);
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

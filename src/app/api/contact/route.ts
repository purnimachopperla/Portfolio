import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { siteConfig } from "@/lib/site";
import { readJson } from "@/lib/read-json";

export const runtime = "nodejs";

/**
 * Single-line fields must not carry newlines or control characters. They end
 * up in an email subject and in the rendered body, and a CR/LF in a header
 * position is the classic header-injection primitive — Brevo takes JSON so it
 * isn't exploitable here, but stripping it costs nothing and keeps the field
 * safe if the transport is ever swapped for raw SMTP.
 */
const stripControlCharacters = (value: string, keepNewlines = false) =>
  Array.from(value)
    .filter((character) => {
      const code = character.charCodeAt(0);
      return !(
        code <= 0x1f && !(keepNewlines && code === 0x0a) ||
        (code >= 0x7f && code <= 0x9f)
      );
    })
    .join("");

const singleLine = (max: number) =>
  z
    .string()
    .transform((value) => stripControlCharacters(value).replace(/\s+/g, " ").trim())
    .pipe(z.string().min(1).max(max));

const schema = z.object({
  name: singleLine(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("A valid email is required")
    .max(200),
  subject: singleLine(150),
  message: z
    .string()
    .transform((value) => stripControlCharacters(value, true).trim())
    .pipe(z.string().min(10, "Please write a little more").max(5000)),
  // Honeypot — must be empty.
  company: z.string().optional(),
  elapsedMs: z.number().optional(),
});

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export async function POST(req: Request) {
  // --- Rate limit: 5 submissions / 10 min / IP ---
  const ip = getClientIp(req);
  const rl = rateLimit(`contact:${ip}`, {
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many messages. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)) } }
    );
  }

  const body = await readJson(req, 32_000);
  if (!body.ok) {
    return NextResponse.json(
      { error: body.status === 413 ? "The message is too large." : "Invalid request." },
      { status: body.status }
    );
  }

  const parsed = schema.safeParse(body.value);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input." },
      { status: 400 }
    );
  }

  const { name, email, subject, message, company, elapsedMs } = parsed.data;

  // Honeypot filled or form submitted implausibly fast => treat as spam,
  // but respond 200 so bots don't learn anything.
  if (company || (typeof elapsedMs === "number" && elapsedMs < 1200)) {
    return NextResponse.json({ ok: true, message: "Thanks!" });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || siteConfig.name;
  const toEmail = process.env.CONTACT_TO_EMAIL;

  // Do not report successful delivery when the mail provider is missing.
  if (!apiKey || !senderEmail || !toEmail) {
    return NextResponse.json(
      { error: "The contact form is temporarily unavailable. Please use a social link instead." },
      { status: 503 }
    );
  }

  const sender = { email: senderEmail, name: senderName };

  // 1) Owner notification — the message lands in Purnima's inbox, with the
  //    visitor set as reply-to so a reply goes straight back to them.
  const ownerEmail = {
    sender,
    to: [{ email: toEmail, name: siteConfig.name }],
    replyTo: { email, name },
    subject: `New message from ${name} — ${subject}`,
    htmlContent: renderOwnerEmail({ name, email, subject, message }),
  };

  // 2) Visitor auto-reply — a branded confirmation so the sender knows it
  //    arrived. Reply-to is Purnima so a reply reaches her directly.
  const visitorEmail = {
    sender,
    to: [{ email, name }],
    replyTo: { email: toEmail, name: siteConfig.name },
    subject: `Thanks for reaching out, ${firstName(name)} — I got your message`,
    htmlContent: renderVisitorEmail({ name, subject, message }),
  };

  try {
    // The owner notification is the one that must succeed. Send it first and
    // surface a real error if Brevo rejects it (e.g. Authorised-IPs 401).
    const ownerRes = await sendBrevo(apiKey, ownerEmail);
    if (!ownerRes.ok) {
      console.error("[contact] Brevo owner-email error:", ownerRes.status, ownerRes.detail);

      // Brevo's "Authorised IPs" security setting rejects any key used from an
      // unlisted IP. It is the single most common way this form dies, and the
      // generic 401 gives no hint, so name it explicitly — and note that a
      // serverless host's egress IP is not stable, so the allowlist has to be
      // turned off (not extended) before deploying.
      if (ownerRes.status === 401 && /unrecognised IP|authorised_ips/i.test(ownerRes.detail ?? "")) {
        console.error(
          "[contact] Brevo is rejecting this server's IP. Fix at " +
            "https://app.brevo.com/security/authorised_ips — either allowlist the IP " +
            "above, or disable Authorised IPs entirely (required for serverless hosts, " +
            "whose outbound IP changes between invocations)."
        );
      }
      throw new Error(ownerRes.detail || "Email provider rejected the request.");
    }

    // The visitor auto-reply is best-effort — if it fails we still consider
    // the submission a success (the message reached Purnima).
    const visitorRes = await sendBrevo(apiKey, visitorEmail);
    if (!visitorRes.ok) {
      console.error(
        "[contact] Brevo visitor auto-reply failed (non-fatal):",
        visitorRes.status,
        visitorRes.detail
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Thanks for reaching out! Check your inbox — I'll be in touch soon.",
    });
  } catch (e) {
    return NextResponse.json(
      {
        error: "Couldn't send right now. Please try again shortly.",
        // In development, hand the actual provider response to the browser so
        // a broken mail pipeline is debuggable without tailing server logs.
        // Never in production: the detail can carry account internals.
        ...(process.env.NODE_ENV !== "production" && {
          detail: e instanceof Error ? e.message : String(e),
        }),
      },
      { status: 502 }
    );
  }
}

async function sendBrevo(
  apiKey: string,
  payload: unknown
): Promise<{ ok: boolean; status: number; detail?: string }> {
  try {
    const res = await fetch(BREVO_ENDPOINT, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { ok: false, status: res.status, detail };
    }
    return { ok: true, status: res.status };
  } catch (e) {
    return { ok: false, status: 0, detail: e instanceof Error ? e.message : "network" };
  }
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

function esc(s: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return s.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

// --- Brand tokens (inline — email clients ignore <style>/external CSS) ---
const C = {
  cream: "#FAF7F2",
  surface: "#FFFFFF",
  ink: "#1C1917",
  muted: "#6B625B",
  line: "#E7DDD0",
  accent: "#EA580C",
  accentSoft: "#FDEEE3",
};

function shell(inner: string): string {
  return `<!doctype html><html><body style="margin:0;background:${C.cream};padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:${C.surface};border:1px solid ${C.line};border-radius:16px;overflow:hidden">
      ${inner}
      <tr><td style="padding:20px 32px;border-top:1px solid ${C.line};background:${C.cream}">
        <p style="margin:0;font-size:12px;color:${C.muted};line-height:1.5">${esc(siteConfig.name)} · ${esc(siteConfig.role)}<br/><a href="${siteConfig.url}" style="color:${C.accent};text-decoration:none">${siteConfig.url.replace(/^https?:\/\//, "")}</a></p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

function renderOwnerEmail(d: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  return shell(`
    <tr><td style="padding:28px 32px 8px">
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${C.accent};font-weight:700">New portfolio message</p>
      <h1 style="margin:0;font-size:22px;line-height:1.3;color:${C.ink}">${esc(d.subject)}</h1>
    </td></tr>
    <tr><td style="padding:12px 32px 0">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.cream};border-radius:12px">
        <tr><td style="padding:14px 16px">
          <p style="margin:0;font-size:13px;color:${C.muted}">From</p>
          <p style="margin:2px 0 0;font-size:15px;color:${C.ink}"><strong>${esc(d.name)}</strong> &lt;<a href="mailto:${esc(d.email)}" style="color:${C.accent};text-decoration:none">${esc(d.email)}</a>&gt;</p>
        </td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:20px 32px 28px">
      <p style="margin:0 0 8px;font-size:13px;color:${C.muted}">Message</p>
      <div style="white-space:pre-wrap;font-size:15px;line-height:1.65;color:${C.ink}">${esc(d.message)}</div>
      <div style="margin-top:24px">
        <a href="mailto:${esc(d.email)}?subject=Re:%20${encodeURIComponent(d.subject)}" style="display:inline-block;background:${C.accent};color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:11px 22px;border-radius:999px">Reply to ${esc(firstName(d.name))}</a>
      </div>
    </td></tr>`);
}

function renderVisitorEmail(d: {
  name: string;
  subject: string;
  message: string;
}): string {
  return shell(`
    <tr><td style="padding:32px 32px 8px">
      <p style="margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${C.accent};font-weight:700">Message received</p>
      <h1 style="margin:0;font-size:24px;line-height:1.3;color:${C.ink}">Thanks, ${esc(firstName(d.name))} 👋</h1>
    </td></tr>
    <tr><td style="padding:14px 32px 0">
      <p style="margin:0;font-size:15px;line-height:1.65;color:${C.ink}">Your message came through and I'll get back to you personally as soon as I can — usually within a day or two.</p>
    </td></tr>
    <tr><td style="padding:20px 32px 0">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.accentSoft};border-radius:12px">
        <tr><td style="padding:16px 18px">
          <p style="margin:0;font-size:12px;color:${C.muted}">You wrote</p>
          <p style="margin:4px 0 10px;font-size:14px;font-weight:600;color:${C.ink}">${esc(d.subject)}</p>
          <div style="white-space:pre-wrap;font-size:14px;line-height:1.6;color:${C.muted}">${esc(clip(d.message, 400))}</div>
        </td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:24px 32px 28px">
      <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${C.ink}">In the meantime, feel free to explore my work:</p>
      <a href="${siteConfig.url}/projects" style="display:inline-block;background:${C.accent};color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:11px 22px;border-radius:999px">View my projects</a>
      <p style="margin:20px 0 0;font-size:14px;color:${C.muted}">— ${esc(siteConfig.name)}</p>
    </td></tr>`);
}

function clip(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n).trimEnd()}…` : s;
}

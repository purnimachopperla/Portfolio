"use client";

import * as React from "react";
import { Loader2, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { socials } from "@/lib/data/profile";

type Status = "idle" | "sending" | "sent" | "error";

const linkedin = socials.find((s) => s.key === "linkedin");

/**
 * The message form the assistant can open inside the thread.
 *
 * It posts to the same `/api/contact` route as the page form, so it inherits
 * the same validation, rate limit, spam checks and delivery path — there is
 * one way to send mail from this site, not two.
 *
 * Details are collected with real labelled fields rather than by asking the
 * model to extract a name and address out of conversation: an email address
 * transcribed by an LLM is an email address that silently bounces.
 */
export function ChatContactForm({ onSent }: { onSent?: () => void }) {
  const [status, setStatus] = React.useState<Status>("idle");
  const [error, setError] = React.useState("");
  const mountedAt = React.useRef(Date.now());
  const firstFieldRef = React.useRef<HTMLInputElement>(null);

  // The form appears mid-conversation, so move focus to it — otherwise a
  // keyboard user has to hunt for where the thread just went.
  React.useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") || ""),
          email: String(data.get("email") || ""),
          subject: "Message from the site chat",
          message: String(data.get("message") || ""),
          company: String(data.get("company") || ""),
          elapsedMs: Date.now() - mountedAt.current,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Could not send your message.");

      setStatus("sent");
      onSent?.();
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error ? err.message : "Could not send your message."
      );
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-success/30 bg-success/10 px-3.5 py-3 text-sm">
        <p className="flex items-center gap-2 font-medium text-success">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden />
          Sent — it&apos;s in her inbox.
        </p>
        <p className="mt-1 pl-6 text-muted-foreground">
          She replies personally, usually within a day or two.
        </p>
      </div>
    );
  }

  const field =
    "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground placeholder:text-faint focus-visible:border-accent focus-visible:outline-none";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label="Send Purnima a message"
      className="rounded-2xl border border-border bg-background p-3"
    >
      <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        Your details
      </p>

      <div className="space-y-2">
        <div>
          <label htmlFor="chat-name" className="sr-only">
            Your name
          </label>
          <input
            ref={firstFieldRef}
            id="chat-name"
            name="name"
            required
            autoComplete="name"
            placeholder="Your name"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="chat-email" className="sr-only">
            Your email
          </label>
          <input
            id="chat-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="chat-message" className="sr-only">
            Your message
          </label>
          <textarea
            id="chat-message"
            name="message"
            required
            rows={3}
            placeholder="What would you like to say?"
            className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-faint focus-visible:border-accent focus-visible:outline-none"
          />
        </div>
      </div>

      {/* Honeypot — same trap the page form uses. */}
      <div className="absolute left-[-9999px]" aria-hidden>
        <label htmlFor="chat-company">Company (leave blank)</label>
        <input id="chat-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" && (
        <div role="alert" className="mt-2.5 text-xs">
          <p className="flex items-start gap-1.5 text-danger">
            <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden />
            {error}
          </p>
          {linkedin && (
            <p className="mt-1 pl-5 text-muted-foreground">
              You can also reach her on{" "}
              <a
                href={linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent underline underline-offset-2"
              >
                LinkedIn
              </a>
              .
            </p>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-50"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Sending…
          </>
        ) : (
          <>
            <Send className="size-4" aria-hidden />
            Send to Purnima
          </>
        )}
      </button>
    </form>
  );
}

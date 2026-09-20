"use client";

import * as React from "react";
import { Send, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { socials } from "@/lib/data/profile";

const linkedin = socials.find((s) => s.key === "linkedin");

type Status = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const [status, setStatus] = React.useState<Status>("idle");
  const [message, setMessage] = React.useState("");
  const startedAt = React.useRef<number>(Date.now());

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    const form = e.currentTarget;
    const data = new FormData(form);

    // Honeypot: bots fill hidden fields; humans don't.
    if (data.get("company")) {
      setStatus("success"); // silently pretend success
      form.reset();
      return;
    }

    const payload = {
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      subject: String(data.get("subject") || ""),
      message: String(data.get("message") || ""),
      company: String(data.get("company") || ""),
      // Time-on-page as a lightweight bot signal.
      elapsedMs: Date.now() - startedAt.current,
    };

    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json?.error || "Could not send your message.");
      }

      setStatus("success");
      setMessage(
        json?.message ||
          "Thanks for reaching out! Your message is on its way."
      );
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-accent-soft text-accent">
          <CheckCircle2 className="size-7" />
        </span>
        <h3 className="mt-4 text-xl font-semibold">Message sent</h3>
        <p className="mt-2 max-w-sm text-muted-foreground">{message}</p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => setStatus("idle")}
        >
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-border bg-surface p-6 md:p-8"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" htmlFor="name">
          <Input id="name" name="name" required autoComplete="name" placeholder="Your name" />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
          />
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Subject" htmlFor="subject">
          <Input id="subject" name="subject" required placeholder="What's this about?" />
        </Field>
      </div>

      <div className="mt-5">
        <Field label="Message" htmlFor="message">
          <Textarea
            id="message"
            name="message"
            required
            rows={6}
            placeholder="Tell me a bit about your project, role, or question…"
          />
        </Field>
      </div>

      {/* Honeypot — visually hidden, off-screen, ignored by real users */}
      <div className="absolute left-[-9999px]" aria-hidden>
        <label htmlFor="company">Company (leave blank)</label>
        <input
          id="company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* role="alert" so a submit failure is announced, not just painted.
          A failed send must never be a dead end — if the mail provider is
          down, the visitor still gets a way through. */}
      {status === "error" && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-3 text-sm"
        >
          <p className="flex items-start gap-2 text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {message}
          </p>
          {linkedin && (
            <p className="mt-2 pl-6 text-muted-foreground">
              In the meantime you can reach me on{" "}
              <a
                href={linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline font-medium text-accent"
              >
                LinkedIn
              </a>
              .
            </p>
          )}
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        className="mt-6 w-full rounded-full sm:w-auto"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            <Send className="size-4" />
            Send message
          </>
        )}
      </Button>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

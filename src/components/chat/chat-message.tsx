"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { siteConfig } from "@/lib/site";

/** Paths the assistant is allowed to link to. Anything else is dropped. */
const ALLOWED_PATHS = new Set([
  "/",
  "/about",
  "/projects",
  "/stats",
  "/certifications",
  "/contact",
]);

export type ChatAction =
  | { kind: "link"; href: string; label: string }
  | { kind: "resume" }
  | { kind: "contact" };

/**
 * The assistant appends action tags like `[[contact]]` or
 * `[[link:/projects|See her projects]]` to a reply. This pulls them out of the
 * text and turns them into real controls.
 *
 * Two things matter here:
 *
 * 1. **Link targets are allowlisted.** The model is choosing a URL, and model
 *    output is untrusted input. Without this check a hallucinated or injected
 *    `[[link:https://evil.example|Click]]` would render as a button the
 *    visitor is being invited to press. Only known in-app paths survive.
 * 2. **Parsing runs on partial text.** Replies stream token by token, so a
 *    half-written `[[cont` must not flash on screen — anything from an
 *    unclosed `[[` onward is held back until the tag completes.
 */
export function parseAssistantMessage(raw: string): {
  text: string;
  actions: ChatAction[];
} {
  const actions: ChatAction[] = [];
  const seen = new Set<string>();

  let text = raw.replace(/\[\[([^\]]*)\]\]/g, (_full, body: string) => {
    const spec = String(body).trim();

    if (spec === "contact") {
      if (!seen.has("contact")) {
        seen.add("contact");
        actions.push({ kind: "contact" });
      }
      return "";
    }
    if (spec === "resume") {
      if (!seen.has("resume")) {
        seen.add("resume");
        actions.push({ kind: "resume" });
      }
      return "";
    }
    if (spec.startsWith("link:")) {
      const [href, label] = spec.slice(5).split("|");
      const path = (href || "").trim();
      if (ALLOWED_PATHS.has(path) && !seen.has(path)) {
        seen.add(path);
        actions.push({
          kind: "link",
          href: path,
          label: (label || path).trim() || path,
        });
      }
      return "";
    }
    // Unknown tag: drop it rather than showing raw syntax to the visitor.
    return "";
  });

  // Hide a tag that is still being streamed in.
  const open = text.lastIndexOf("[[");
  if (open !== -1 && text.indexOf("]]", open) === -1) {
    text = text.slice(0, open);
  }

  return { text: text.trim(), actions: actions.slice(0, 3) };
}

export function ChatActions({
  actions,
  onContact,
  onResume,
  onNavigate,
}: {
  actions: ChatAction[];
  onContact: () => void;
  onResume: () => void;
  onNavigate: () => void;
}) {
  if (!actions.length) return null;

  const base =
    "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent";

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {actions.map((a, i) => {
        if (a.kind === "contact") {
          return (
            <button key={i} type="button" onClick={onContact} className={base}>
              <Mail className="size-3.5" aria-hidden />
              Send a message
            </button>
          );
        }
        if (a.kind === "resume") {
          return (
            <button key={i} type="button" onClick={onResume} className={base}>
              <FileText className="size-3.5" aria-hidden />
              View resume
            </button>
          );
        }
        return (
          <Link key={i} href={a.href} onClick={onNavigate} className={base}>
            {a.label}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        );
      })}
    </div>
  );
}

export { siteConfig };

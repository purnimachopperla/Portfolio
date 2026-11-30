"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { EASE, DUR } from "@/lib/motion";
import { MessageCircle, X, ArrowUp, Mail, FileText } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { openResume } from "@/components/resume-modal";
import { Logo } from "@/components/brand/logo";
import { parseAssistantMessage, ChatActions } from "@/components/chat/chat-message";
import { ChatContactForm } from "@/components/chat/chat-contact-form";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  /** Renders the inline contact form under this turn. */
  form?: boolean;
};

const SUGGESTIONS = [
  "What has Purnima built?",
  "What's her tech stack?",
  "I'd like to get in touch",
];

export function ChatWidget({ initiallyOpen = false }: { initiallyOpen?: boolean } = {}) {
  const [open, setOpen] = React.useState(initiallyOpen);
  const [input, setInput] = React.useState("");
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = React.useState(false);
  const [thinking, setThinking] = React.useState(false);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const abortRef = React.useRef<AbortController | null>(null);
  /**
   * Whether the view is pinned to the newest message. Once a visitor scrolls
   * up to re-read something, auto-scroll must stop fighting them — yanking the
   * view back on every streamed token is the classic chat annoyance.
   */
  const pinned = React.useRef(true);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  const scrollToBottom = React.useCallback((smooth = false) => {
    const el = scrollRef.current;
    if (!el || !pinned.current) return;
    el.scrollTo({
      top: el.scrollHeight,
      // During streaming this fires many times a second; a smooth scroll per
      // token queues animations on top of each other and stutters.
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  React.useEffect(() => {
    if (open) {
      pinned.current = true;
      requestAnimationFrame(() => scrollToBottom());
    }
  }, [open, scrollToBottom]);

  // Close on Escape while the panel has focus somewhere inside.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  React.useEffect(() => () => abortRef.current?.abort(), []);

  const appendAssistant = React.useCallback(
    (content: string, form = false) => {
      setMessages((m) => [...m, { role: "assistant", content, form }]);
      requestAnimationFrame(() => scrollToBottom(true));
    },
    [scrollToBottom]
  );

  const openContactForm = React.useCallback(() => {
    setMessages((m) => {
      // Never stack two forms.
      if (m.some((x) => x.form)) return m;
      return [
        ...m,
        {
          role: "assistant",
          content: "Tell me who you are and what you'd like to say:",
          form: true,
        },
      ];
    });
    pinned.current = true;
    requestAnimationFrame(() => scrollToBottom(true));
  }, [scrollToBottom]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || streaming) return;

    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);
    setThinking(true);
    pinned.current = true;
    requestAnimationFrame(() => scrollToBottom(true));

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Only role/content go upstream — the `form` flag is UI state.
        body: JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error || "Something went wrong. Please try again.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        if (acc.length > 0) setThinking(false);
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: acc };
          return copy;
        });
        scrollToBottom();
      }
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      const message =
        e instanceof Error ? e.message : "Something went wrong. Please try again.";
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", content: message };
        return copy;
      });
    } finally {
      setStreaming(false);
      setThinking(false);
      abortRef.current = null;
    }
  }

  return (
    <>
      {/* Launcher */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close messages" : "Message Purnima"}
        aria-expanded={open}
        className="safe-b safe-r fixed z-50 inline-flex size-14 items-center justify-center gap-2 rounded-full bg-foreground text-background shadow-lg shadow-black/10 transition-colors hover:bg-accent hover:text-accent-foreground sm:size-auto sm:min-h-12 sm:px-4 sm:py-3"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: DUR.micro }}
            >
              <X className="size-5" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DUR.micro }}
            >
              <MessageCircle className="size-5" />
              <span className="hidden text-sm font-medium sm:inline">
                Ask about me
              </span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Ask about Purnima"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: DUR.fast, ease: EASE.out }}
            className="safe-r fixed bottom-[5.5rem] z-50 flex h-[32rem] max-h-[calc(100dvh-9rem)] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border px-5 py-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft">
                <Logo className="size-6" ring={false} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Ask about {siteConfig.shortName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  Answers drawn from her profile &amp; work
                </p>
              </div>
            </div>

            {/*
              Messages.

              `data-lenis-prevent` is what makes this scroll at all. Lenis runs
              a page-wide smooth-scroll that swallows wheel and touch events, so
              without opting this subtree out, the wheel scrolled the page
              behind the panel and the thread never moved. `overscroll-contain`
              then stops a scroll that reaches the end from chaining out to the
              page.
            */}
            <section
              ref={scrollRef}
              onScroll={onScroll}
              data-lenis-prevent
              aria-label="Conversation"
              className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4"
            >
              {messages.length === 0 && (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Hi — ask me anything about {siteConfig.shortName}&apos;s
                    background, skills, or projects. I can also send her a
                    message for you.
                  </p>
                  <div className="flex flex-col gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => send(s)}
                        className="group flex min-h-11 items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 text-left text-sm text-foreground transition-colors hover:border-accent hover:bg-accent-soft"
                      >
                        {s}
                        <ArrowUp className="size-3.5 rotate-45 text-faint transition-colors group-hover:text-accent" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) => {
                const isLast = i === messages.length - 1;

                if (m.role === "user") {
                  return (
                    <div key={i} className="flex justify-end">
                      <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-foreground px-3.5 py-2.5 text-sm leading-relaxed text-background">
                        {m.content}
                      </div>
                    </div>
                  );
                }

                const { text, actions } = parseAssistantMessage(m.content);
                const showThinking = isLast && thinking && !text;

                return (
                  <div key={i} className="flex flex-col items-start">
                    {(text || showThinking) && (
                      <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-md bg-surface-muted px-3.5 py-2.5 text-sm leading-relaxed text-foreground">
                        {showThinking ? <Thinking /> : text}
                      </div>
                    )}

                    {!streaming && (
                      <ChatActions
                        actions={actions}
                        onContact={openContactForm}
                        onResume={() => {
                          setOpen(false);
                          openResume();
                        }}
                        onNavigate={() => setOpen(false)}
                      />
                    )}

                    {m.form && (
                      <div className="mt-2 w-full">
                        <ChatContactForm
                          onSent={() =>
                            appendAssistant(
                              "Thanks — that's on its way. Anything else you'd like to know?"
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </section>

            {/* Always-available shortcuts, so these paths exist even when the
                model doesn't think to offer them. */}
            <div className="flex flex-wrap gap-1.5 border-t border-border px-3 pt-2.5">
              <button
                type="button"
                onClick={openContactForm}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium transition-colors hover:border-accent hover:text-accent"
              >
                <Mail className="size-3.5" aria-hidden />
                Message her
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openResume();
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium transition-colors hover:border-accent hover:text-accent"
              >
                <FileText className="size-3.5" aria-hidden />
                Resume
              </button>
              <Link
                href="/projects"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium transition-colors hover:border-accent hover:text-accent"
              >
                Projects
              </Link>
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message…"
                aria-label="Message"
                className="h-11 flex-1 rounded-full border border-border bg-background px-4 text-sm text-foreground placeholder:text-faint focus-visible:border-accent focus-visible:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || streaming}
                aria-label="Send"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-40"
              >
                <ArrowUp className="size-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** A calm "composing" indicator — a single sliding bar, not the cliché
 * three bouncing dots that read as a generic chatbot. */
function Thinking() {
  return (
    <span role="status" className="inline-flex h-4 items-center" aria-label="Composing a reply">
      <span className="relative block h-1 w-10 overflow-hidden rounded-full bg-border">
        <motion.span
          className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-accent"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
        />
      </span>
    </span>
  );
}

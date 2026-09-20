"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, Download, ExternalLink, FileText } from "lucide-react";
import { EASE, DUR } from "@/lib/motion";
import { siteConfig } from "@/lib/site";

/** Any component can open the resume without prop-drilling a handler. */
export const OPEN_RESUME_EVENT = "purnima:open-resume";

export function openResume() {
  window.dispatchEvent(new Event(OPEN_RESUME_EVENT));
}

/**
 * Resume viewer.
 *
 * Opens the PDF in place instead of punting the visitor to a new tab — a
 * recruiter skimming the site shouldn't lose it to a PDF viewer. The embed can
 * still fail (some browsers refuse to render a cross-origin PDF inline, and
 * mobile Safari does its own thing), so "open in a new tab" and "download" are
 * always present rather than being offered only after something breaks.
 *
 * Dialog behaviour that has to be right: Escape closes, the page behind does
 * not scroll, focus moves into the dialog and is trapped there, and focus
 * returns to whatever opened it on close.
 */
export function ResumeModal() {
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const openerRef = React.useRef<HTMLElement | null>(null);

  const [inlineCapable, setInlineCapable] = React.useState(true);

  React.useEffect(() => {
    setMounted(true);
    /*
      Mobile browsers do not render a cross-origin PDF in an iframe. iOS
      Safari and Android Chrome either paint nothing or offer a download, so
      embedding there produces a modal that opens onto a blank rectangle and
      reads as broken. On those viewports the dialog skips the embed entirely
      and leads with the two actions a phone user wanted anyway.
    */
    setInlineCapable(
      window.matchMedia("(min-width: 768px)").matches &&
        window.matchMedia("(pointer: fine)").matches
    );
  }, []);

  React.useEffect(() => {
    const onOpen = () => {
      openerRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener(OPEN_RESUME_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_RESUME_EVENT, onOpen);
  }, []);

  const close = React.useCallback(() => {
    setOpen(false);
    // Hand focus back to the control that opened the dialog.
    openerRef.current?.focus?.();
  }, []);

  React.useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key !== "Tab") return;

      // Trap Tab inside the dialog.
      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    // Move focus in on the next frame, once the panel has rendered.
    const id = requestAnimationFrame(() =>
      panelRef.current?.querySelector<HTMLElement>("button")?.focus()
    );

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      cancelAnimationFrame(id);
    };
  }, [open, close]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DUR.fast }}
        >
          <div
            className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm"
            onClick={close}
            aria-hidden
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Resume"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: DUR.base, ease: EASE.out }}
            className="relative flex h-[min(88dvh,60rem)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                <FileText className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">Resume</p>
                <p className="truncate text-xs text-muted-foreground">
                  {siteConfig.name}
                </p>
              </div>

              <a
                href={siteConfig.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-h-10 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium transition-colors hover:border-accent hover:text-accent md:inline-flex"
              >
                <ExternalLink className="size-3.5" aria-hidden />
                New tab
              </a>
              <a
                href={siteConfig.resumePath}
                download
                className="hidden min-h-10 items-center gap-1.5 rounded-full bg-accent px-3 text-xs font-medium text-accent-foreground transition-colors hover:bg-accent-hover md:inline-flex"
              >
                <Download className="size-3.5" aria-hidden />
                Download
              </a>
              <button
                type="button"
                onClick={close}
                aria-label="Close resume"
                className="grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <div className="relative flex-1 bg-surface-muted">
              {inlineCapable ? (
                <>
                  {/* Fallback sits underneath: if a desktop browser still
                      refuses the PDF, the iframe paints nothing and this
                      shows through. */}
                  <div className="absolute inset-0 grid place-items-center p-6 text-center">
                    <div>
                      <p className="text-sm font-medium">
                        Preview isn&apos;t available in this browser.
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Use Download or New tab above to read it.
                      </p>
                    </div>
                  </div>
                  <iframe
                    src={`${siteConfig.resumePath}#view=FitH`}
                    title={`${siteConfig.name} — resume`}
                    className="absolute inset-0 h-full w-full border-0"
                  />
                </>
              ) : (
                <div className="grid h-full place-items-center p-6 text-center">
                  <div className="w-full max-w-xs">
                    <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent">
                      <FileText className="size-6" aria-hidden />
                    </span>
                    <p className="mt-4 font-display text-lg font-medium">
                      {siteConfig.name} — Resume
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      PDF · opens in your device&apos;s reader
                    </p>

                    <a
                      href={siteConfig.resumePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
                    >
                      <ExternalLink className="size-4" aria-hidden />
                      Open resume
                    </a>
                    <a
                      href={siteConfig.resumePath}
                      download
                      className="mt-2.5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border-strong px-5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
                    >
                      <Download className="size-4" aria-hidden />
                      Download
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\<>[]{}=+*#$%";

/**
 * DecryptedText (reactbits.dev) — the label scrambles through random glyphs
 * and resolves left-to-right. Fires once on view, or on hover when
 * `on="hover"`.
 *
 * The settled string is the accessible name; the scramble is aria-hidden so a
 * screen reader never announces garbage mid-flight.
 */
export function DecryptedText({
  text,
  className,
  speed = 38,
  on = "view",
}: {
  text: string;
  className?: string;
  /** ms per resolve step */
  speed?: number;
  on?: "view" | "hover";
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = React.useState(text);
  const timer = React.useRef<number | null>(null);

  const run = React.useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(text);
      return;
    }
    if (timer.current) window.clearInterval(timer.current);

    let revealed = 0;
    timer.current = window.setInterval(() => {
      revealed += 1;
      if (revealed > text.length) {
        if (timer.current) window.clearInterval(timer.current);
        setDisplay(text);
        return;
      }
      const scrambled = text
        .split("")
        .map((ch, i) => {
          if (i < revealed || ch === " ") return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join("");
      setDisplay(scrambled);
    }, speed);
  }, [text, speed]);

  React.useEffect(() => {
    if (on !== "view") return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [on, run]);

  React.useEffect(
    () => () => {
      if (timer.current) window.clearInterval(timer.current);
    },
    []
  );

  return (
    <span
      ref={ref}
      className={cn("inline-block tabular-nums", className)}
      onMouseEnter={on === "hover" ? run : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>{display}</span>
    </span>
  );
}

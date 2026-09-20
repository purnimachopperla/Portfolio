"use client";

import * as React from "react";
import { registerGsap, gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * ScrollFloat (reactbits.dev) — characters rise, fade and un-blur scrubbed to
 * the scroll position rather than on a fixed timer, so the headline feels
 * physically attached to the scrollbar.
 */
export function ScrollFloat({
  text,
  className,
  as = "h2",
  start = "top 88%",
  end = "top 40%",
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  start?: string;
  end?: string;
}) {
  const ref = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerGsap();

    const chars = el.querySelectorAll<HTMLElement>("[data-float-char]");
    if (!chars.length) return;

    if (prefersReducedMotion()) {
      gsap.set(chars, { opacity: 1, yPercent: 0, scaleY: 1, filter: "none" });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { opacity: 0, yPercent: 110, scaleY: 2.2, scaleX: 0.75, transformOrigin: "50% 0%" },
        {
          opacity: 1,
          yPercent: 0,
          scaleY: 1,
          scaleX: 1,
          ease: "back.inOut(1.6)",
          stagger: 0.03,
          scrollTrigger: { trigger: el, start, end, scrub: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, start, end]);

  const Tag = as as React.ElementType;

  return (
    <Tag ref={ref} className={cn("overflow-hidden", className)}>
      <span className="sr-only">{text}</span>
      {/* Grouped by word so the browser only breaks lines between words, not
          between individual character spans. */}
      <span aria-hidden>
        {text.split(/(\s+)/).filter((w) => w !== "").map((word, w) =>
          /^\s+$/.test(word) ? (
            <span key={w}> </span>
          ) : (
            <span key={w} className="inline-block whitespace-nowrap">
              {Array.from(word).map((ch, i) => (
                <span
                  key={i}
                  data-float-char
                  className="inline-block will-change-transform"
                >
                  {ch}
                </span>
              ))}
            </span>
          )
        )}
      </span>
    </Tag>
  );
}

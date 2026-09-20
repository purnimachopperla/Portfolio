"use client";

import * as React from "react";
import { registerGsap, gsap, prefersReducedMotion } from "@/lib/gsap";
import { GSAP_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * SplitText (reactbits.dev) — character-level entrance with a 3D rotate.
 *
 * Accessibility: the real string stays in one visually-hidden node so screen
 * readers and crawlers read a sentence, not a column of letters. The split
 * copy is aria-hidden decoration.
 */
export function SplitText({
  text,
  className,
  as = "span",
  delay = 0,
  duration = 0.7,
  stagger = 0.018,
  splitBy = "chars",
  trigger = "load",
  start = "top 85%",
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  delay?: number;
  duration?: number;
  stagger?: number;
  splitBy?: "chars" | "words";
  /** "load" animates on mount, "scroll" waits for the element to enter view. */
  trigger?: "load" | "scroll";
  start?: string;
}) {
  const ref = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerGsap();

    const parts = el.querySelectorAll<HTMLElement>("[data-split-part]");
    if (!parts.length) return;

    if (prefersReducedMotion()) {
      gsap.set(parts, { opacity: 1, y: 0, rotateX: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        parts,
        { opacity: 0, y: 28, rotateX: -55 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration,
          delay,
          stagger,
          ease: GSAP_EASE.out,
          ...(trigger === "scroll"
            ? { scrollTrigger: { trigger: el, start, once: true } }
            : {}),
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, duration, stagger, trigger, start]);

  const Tag = as as React.ElementType;

  // Characters are laid out as inline-blocks, which the browser is free to
  // break between — that turns "Chopperla" into "C / hopperla" at the wrong
  // viewport width. Grouping each word in its own non-wrapping span keeps line
  // breaking at word boundaries while still animating per character.
  const words = text.split(/(\s+)/).filter((w) => w !== "");

  return (
    <Tag ref={ref} className={cn("[perspective:800px]", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline [transform-style:preserve-3d]">
        {words.map((word, w) =>
          /^\s+$/.test(word) ? (
            <span key={w}> </span>
          ) : (
            <span key={w} className="inline-block whitespace-nowrap">
              {(splitBy === "words" ? [word] : Array.from(word)).map((unit, i) => (
                <span
                  key={i}
                  data-split-part
                  className="inline-block will-change-transform"
                >
                  {unit}
                </span>
              ))}
            </span>
          )
        )}
      </span>
    </Tag>
  );
}

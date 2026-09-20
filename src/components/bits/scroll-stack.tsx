"use client";

import * as React from "react";
import { registerGsap, gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * ScrollStack (reactbits.dev) — cards stick one after another and the card
 * being left behind shrinks and dims under the one arriving, so a sequence
 * reads as a physical deck rather than a list.
 *
 * Uses sticky positioning rather than ScrollTrigger pinning, which keeps
 * native scroll feel on mobile. Under reduced motion the cards fall back to
 * static flow, fully readable, with no scaling.
 */
export function ScrollStack({
  children,
  className,
  itemClassName,
}: {
  children: React.ReactNode;
  className?: string;
  itemClassName?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const items = React.Children.toArray(children);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", el);

      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        gsap.to(card, {
          scale: 0.94 - (cards.length - 1 - i) * 0.012,
          opacity: 0.5,
          ease: "none",
          scrollTrigger: {
            trigger: cards[i + 1],
            start: "top 80%",
            end: "top 30%",
            scrub: true,
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, [items.length]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      {items.map((child, i) => (
        <div
          key={i}
          data-stack-card
          className={cn(
            "sticky origin-top will-change-transform motion-reduce:static",
            itemClassName
          )}
          style={{ top: `calc(6rem + ${i * 1.25}rem)`, zIndex: i + 1 }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}

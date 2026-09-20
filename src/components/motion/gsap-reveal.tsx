"use client";

import * as React from "react";
import { registerGsap, gsap, prefersReducedMotion } from "@/lib/gsap";
import { GSAP_EASE, STAGGER } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Tag = "div" | "section" | "article" | "ul" | "li" | "span";

/**
 * Scroll reveal.
 *
 * Not a plain fade: content rises from behind a clip edge while a small blur
 * resolves, which reads as focus arriving rather than opacity changing. The
 * clip is what makes it feel authored — a fade alone is the default every
 * template ships with.
 *
 * `stagger` animates direct children instead of the wrapper, and uses GSAP's
 * grid-aware stagger so a card grid reveals as a diagonal wave rather than a
 * flat left-to-right sweep.
 */
export function ScrollReveal({
  children,
  className,
  as = "div",
  y = 32,
  stagger = 0,
  duration = 0.9,
  start = "top 85%",
  blur = true,
  from = "start",
}: {
  children: React.ReactNode;
  className?: string;
  as?: Tag;
  /** Vertical offset in px to rise from. */
  y?: number;
  /** If > 0, animate direct children in sequence. */
  stagger?: number;
  duration?: number;
  start?: string;
  /** Resolve a small blur alongside the rise. */
  blur?: boolean;
  /** Grid stagger origin — "center" draws the eye inward first. */
  from?: "start" | "center" | "edges";
}) {
  const ref = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerGsap();

    const targets = stagger > 0 ? Array.from(el.children) : [el];

    if (prefersReducedMotion()) {
      gsap.set(targets, { opacity: 1, y: 0, filter: "none", clipPath: "none" });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        {
          opacity: 0,
          y,
          ...(blur ? { filter: "blur(6px)" } : {}),
        },
        {
          opacity: 1,
          y: 0,
          ...(blur ? { filter: "blur(0px)" } : {}),
          duration,
          ease: GSAP_EASE.out,
          stagger:
            stagger > 0
              ? { each: stagger, from, grid: "auto" }
              : undefined,
          // Clearing the filter afterwards drops the GPU layer the blur forces
          // the browser to keep around for every revealed element.
          clearProps: blur ? "filter" : undefined,
          scrollTrigger: { trigger: el, start, once: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [y, stagger, duration, start, blur, from]);

  const Tag = as as React.ElementType;
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

/**
 * Headline reveal: words sweep up from behind a clip mask.
 *
 * The mask is what sells it — the words appear to emerge from under the line
 * above rather than fading in mid-air. Each word is its own overflow-hidden
 * box, so line wrapping still happens at word boundaries.
 */
export function TextReveal({
  text,
  className,
  as = "h2",
  start = "top 85%",
  delay = 0,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  start?: string;
  delay?: number;
}) {
  const ref = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerGsap();
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    if (!words.length) return;

    if (prefersReducedMotion()) {
      gsap.set(words, { yPercent: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          ease: GSAP_EASE.out,
          stagger: STAGGER.base,
          delay,
          scrollTrigger: { trigger: el, start, once: true },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [start, delay]);

  const Tag = as as React.ElementType;
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={cn("[text-wrap:balance]", className)}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom">
          <span data-word className="inline-block will-change-transform">
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Parallax wrapper — translates its child on the Y axis as it scrolls through
 * the viewport. `speed` > 0 moves slower than scroll (recedes); < 0 faster.
 *
 * Decorative layers only. Parallaxing body copy hurts reading comfort and can
 * trigger motion sickness.
 */
export function Parallax({
  children,
  className,
  speed = 0.2,
}: {
  children: React.ReactNode;
  className?: string;
  speed?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    registerGsap();

    const ctx = gsap.context(() => {
      gsap.to(el, {
        yPercent: -speed * 100,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Image reveal — the frame wipes open from the bottom while the image inside
 * counter-scales, so the picture looks uncovered rather than zoomed.
 */
export function ImageReveal({
  children,
  className,
  start = "top 88%",
}: {
  children: React.ReactNode;
  className?: string;
  start?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    registerGsap();

    const inner = el.firstElementChild;
    if (!inner) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ scrollTrigger: { trigger: el, start, once: true } })
        .fromTo(
          el,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: GSAP_EASE.inOut }
        )
        .fromTo(
          inner,
          { scale: 1.25 },
          { scale: 1, duration: 1.3, ease: GSAP_EASE.out },
          0
        );
    }, el);

    return () => ctx.revert();
  }, [start]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

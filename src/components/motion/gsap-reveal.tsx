"use client";

import * as React from "react";
import { registerGsap, gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type Tag = "div" | "section" | "article" | "ul" | "li" | "span";

/**
 * Scroll-triggered reveal driven by GSAP + ScrollTrigger. Unlike a simple
 * fade, this supports staggered children and a few motion styles so sections
 * feel authored rather than templated.
 */
export function ScrollReveal({
  children,
  className,
  as = "div",
  y = 40,
  stagger = 0,
  duration = 0.9,
  start = "top 82%",
  once = true,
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
  once?: boolean;
}) {
  const ref = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerGsap();

    if (prefersReducedMotion()) {
      gsap.set(stagger > 0 ? el.children : el, { opacity: 1, y: 0 });
      return;
    }

    const targets = stagger > 0 ? Array.from(el.children) : el;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger: stagger > 0 ? stagger : undefined,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start, toggleActions: once ? "play none none none" : "play reverse play reverse" },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [y, stagger, duration, start, once]);

  const Tag = as as React.ElementType;
  // Start hidden to avoid a flash before GSAP initializes.
  return (
    <Tag ref={ref} className={className} style={{ opacity: prefersReducedMotion() ? 1 : undefined }}>
      {children}
    </Tag>
  );
}

/**
 * Headline reveal: splits text into words and sweeps them up from behind a
 * clip mask as the element scrolls in. Purely decorative — the full text is
 * always present for screen readers via the source string.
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
          ease: "power4.out",
          stagger: 0.055,
          delay,
          scrollTrigger: { trigger: el, start },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [start, delay]);

  const Tag = as as React.ElementType;
  const words = text.split(" ");
  const occurrences = new Map<string, number>();
  const keyedWords = words.map((word) => {
    const occurrence = occurrences.get(word) ?? 0;
    occurrences.set(word, occurrence + 1);
    return { word, key: `${word}-${occurrence}` };
  });
  return (
    <Tag ref={ref} className={cn("[text-wrap:balance]", className)} aria-label={text}>
      {keyedWords.map(({ word, key }, index) => (
        <span
          key={key}
          className="inline-block overflow-hidden align-bottom"
          aria-hidden="true"
        >
          <span data-word className="inline-block will-change-transform">
            {word}
            {index < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Parallax wrapper — translates its child on the Y axis as it scrolls through
 * the viewport. `speed` > 0 moves slower than scroll (recedes); < 0 faster.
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

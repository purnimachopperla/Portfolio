"use client";

import * as React from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { EASE, DUR } from "@/lib/motion";

/**
 * Reading progress — a hairline bar across the top of the viewport, plus a
 * back-to-top control that only appears once there is something to go back to.
 *
 * Both read the same `scrollYProgress`, so the ring around the button *is* the
 * bar: one piece of information, shown twice, never disagreeing.
 *
 * The bar is driven by a spring rather than raw scroll so momentum scrolling
 * doesn't make it jitter, and it's `aria-hidden` — a progress bar is a visual
 * affordance, and a screen reader already knows where it is in the document.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 40,
    restDelta: 0.001,
  });

  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    return scrollYProgress.on("change", (v) => setVisible(v > 0.15));
  }, [scrollYProgress]);

  // Ring geometry: r=15 → circumference ≈ 94.25.
  const dash = useTransform(progress, (v) => `${v * 94.25} 94.25`);

  const toTop = () => {
    // Lenis patches window.scrollTo, so this stays smooth when Lenis is on and
    // falls back to a native jump when it isn't (reduced motion).
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[80] h-0.5 origin-left bg-accent"
        style={{ scaleX: progress }}
      />

      <motion.button
        type="button"
        onClick={toTop}
        aria-label="Back to top"
        initial={false}
        animate={{
          opacity: visible ? 1 : 0,
          scale: visible ? 1 : 0.8,
          pointerEvents: visible ? "auto" : "none",
        }}
        transition={{ duration: DUR.fast, ease: EASE.out }}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.94 }}
        className="glass safe-b safe-l fixed z-50 grid size-11 place-items-center rounded-full text-foreground shadow-lg"
      >
        <svg
          className="absolute inset-0 -rotate-90"
          viewBox="0 0 34 34"
          aria-hidden
          focusable="false"
        >
          <motion.circle
            cx="17"
            cy="17"
            r="15"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
            style={{ strokeDasharray: dash }}
          />
        </svg>
        <ArrowUp className="size-4" />
      </motion.button>
    </>
  );
}

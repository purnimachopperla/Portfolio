"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE, DUR, SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * RotatingText (reactbits.dev) — one word swaps for the next on a timer, the
 * outgoing word exiting faster than the incoming word enters, which keeps the
 * swap from feeling sluggish.
 *
 * The container animates its own width to each word (`layout` + `popLayout`)
 * rather than reserving the widest one: reserving leaves a dead gap before the
 * text that follows, and letting it jump would reflow the line on every tick.
 *
 * The full list is exposed to assistive tech once, up front, so the rotation
 * stays purely visual and never machine-guns a live region.
 */
export function RotatingText({
  words,
  interval = 2200,
  className,
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused || words.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % words.length),
      interval
    );
    return () => window.clearInterval(id);
  }, [paused, words.length, interval]);

  return (
    <motion.span
      layout
      transition={{ type: "spring", ...SPRING.snappy }}
      className={cn(
        "relative inline-flex overflow-hidden align-bottom",
        className
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="sr-only">{words.join(", ")}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[index]}
          aria-hidden
          layout
          className="whitespace-nowrap"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{
            y: { duration: DUR.base, ease: EASE.out },
            opacity: { duration: DUR.exit },
          }}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

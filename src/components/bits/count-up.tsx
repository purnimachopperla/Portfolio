"use client";

import * as React from "react";
import { useInView, motion } from "framer-motion";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Counter (reactbits.dev) — a mechanical odometer rather than a number that
 * counts up.
 *
 * A plain count-up re-renders React on every animation frame and shows every
 * intermediate value, including nonsense ones on the way past. Here each digit
 * is a strip of 0–9 that slides to its final position: React renders once, the
 * motion runs entirely on the compositor, and higher-order digits settle first
 * — which is what makes it read as a physical counter rather than a timer.
 *
 * The accessible name is always the final value, so a screen reader never
 * announces a partially-rolled number.
 */
export function CountUp({
  value,
  duration = 1.5,
  suffix = "",
  prefix = "",
  className,
}: {
  value: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const formatted = Math.round(value).toLocaleString();
  const chars = Array.from(formatted);
  const play = inView && !reduced;

  return (
    <span ref={ref} className={cn("inline-flex items-baseline", className)}>
      <span className="sr-only">{`${prefix}${formatted}${suffix}`}</span>

      <span aria-hidden className="inline-flex items-baseline tabular-nums">
        {prefix}
        {chars.map((ch, i) => {
          if (!/\d/.test(ch)) {
            return (
              <span key={i} className="inline-block">
                {ch}
              </span>
            );
          }
          const target = Number(ch);
          // Leading digits land first; each following column trails slightly,
          // the way the wheels on a real odometer settle right-to-left.
          const delay = i * 0.06;

          return (
            <span
              key={i}
              className="relative inline-block overflow-hidden align-baseline"
              style={{ height: "1em", lineHeight: 1 }}
            >
              {/* An invisible 0 reserves the column width so the number never
                  jitters as digits roll. */}
              <span className="invisible block">0</span>
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col"
                initial={false}
                animate={{ y: play ? `${-target}em` : reduced ? `${-target}em` : "0em" }}
                transition={{ duration, delay, ease: EASE.out }}
              >
                {DIGITS.map((d) => (
                  <span key={d} style={{ height: "1em", lineHeight: 1 }}>
                    {d}
                  </span>
                ))}
              </motion.span>
            </span>
          );
        })}
        {suffix}
      </span>
    </span>
  );
}

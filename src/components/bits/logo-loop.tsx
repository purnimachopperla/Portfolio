"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * LogoLoop (reactbits.dev) — a seamless, edge-faded belt of marks that pauses
 * on hover so a visitor can actually read one.
 *
 * The duplicate pass is aria-hidden, so assistive tech reads the list once.
 */
export function LogoLoop({
  children,
  speed = 34,
  reverse = false,
  className,
  gap = "2.5rem",
}: {
  children: React.ReactNode;
  /** seconds per full loop */
  speed?: number;
  reverse?: boolean;
  className?: string;
  gap?: string;
}) {
  return (
    <div
      className={cn(
        "group relative flex overflow-hidden",
        "[mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]",
        className
      )}
    >
      {[0, 1].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy === 1}
          className="flex shrink-0 items-center motion-safe:animate-[marquee_var(--loop-speed)_linear_infinite] motion-safe:group-hover:[animation-play-state:paused]"
          style={{
            gap,
            paddingRight: gap,
            ["--loop-speed" as string]: `${speed}s`,
            animationDirection: reverse ? "reverse" : "normal",
          }}
        >
          {children}
        </div>
      ))}
    </div>
  );
}

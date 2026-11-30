"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Infinite marquee (React Bits inspired). A single, duplicated track keeps
 * the loop seamless and pauses on hover. Its content remains readable without JS.
 */
export function Marquee({
  children,
  className,
  speed = 30,
  reverse = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** seconds per full loop */
  speed?: number;
  reverse?: boolean;
}) {
  return (
    <div
      className={cn("group overflow-hidden", className)}
    >
      <div
        className="flex w-max items-center group-hover:[animation-play-state:paused] motion-reduce:animate-none"
        style={{
          animation: `marquee ${speed}s linear infinite`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        <div className="flex shrink-0 items-center gap-4 pr-4">{children}</div>
        <div aria-hidden="true" className="flex shrink-0 items-center gap-4 pr-4">
          {children}
        </div>
      </div>
    </div>
  );
}

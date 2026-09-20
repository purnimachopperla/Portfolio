"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * StarBorder (reactbits.dev) — two comet-like gradient smears orbit the top
 * and bottom edges of a pill. Used sparingly, on the single primary CTA, so
 * the motion still means "this is the thing to click".
 */
export function StarBorder({
  children,
  className,
  innerClassName,
  speed = "6s",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  speed?: string;
  as?: React.ElementType;
}) {
  return (
    <Tag
      className={cn(
        "relative inline-block overflow-hidden rounded-full p-[1.5px]",
        className
      )}
    >
      <span
        aria-hidden
        className="absolute -bottom-3 right-[-250%] h-[52%] w-[300%] rounded-full opacity-70 motion-safe:animate-[star-move-bottom_var(--star-speed)_linear_infinite]"
        style={{
          ["--star-speed" as string]: speed,
          backgroundImage:
            "radial-gradient(circle, var(--accent), transparent 12%)",
        }}
      />
      <span
        aria-hidden
        className="absolute -top-3 left-[-250%] h-[52%] w-[300%] rounded-full opacity-70 motion-safe:animate-[star-move-top_var(--star-speed)_linear_infinite]"
        style={{
          ["--star-speed" as string]: speed,
          backgroundImage:
            "radial-gradient(circle, var(--accent), transparent 12%)",
        }}
      />
      <span
        className={cn(
          "relative z-10 block rounded-full bg-background",
          innerClassName
        )}
      >
        {children}
      </span>
    </Tag>
  );
}

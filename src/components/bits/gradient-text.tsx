"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Animated gradient text (reactbits-style).
 * Warm palette by default; the gradient slowly pans across the text.
 */
export function GradientText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "bg-clip-text text-transparent [background-size:200%_auto] animate-[gradient-pan_6s_linear_infinite]",
        className
      )}
      style={{
        backgroundImage:
          "linear-gradient(90deg, var(--accent), #f59e0b, #fb7185, var(--accent))",
      }}
    >
      {children}
    </span>
  );
}

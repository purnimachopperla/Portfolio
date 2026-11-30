"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Calm hover card: motion stays in its border and shadow, with no cursor trail
 * or light effect, so touch and reduced-motion users get the same information.
 */
export function SpotlightCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-lg border border-border bg-surface transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-lg",
        className
      )}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
}

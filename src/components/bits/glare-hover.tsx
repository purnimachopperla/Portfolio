"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * GlareHover (reactbits.dev) — a diagonal sheen sweeps across the surface on
 * hover. Pure CSS transform so it stays on the compositor.
 */
export function GlareHover({
  children,
  className,
  angle = 135,
  duration = 700,
}: {
  children: React.ReactNode;
  className?: string;
  angle?: number;
  duration?: number;
}) {
  return (
    <div className={cn("group/glare relative overflow-hidden", className)}>
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 -translate-x-[120%] transition-transform ease-out group-hover/glare:translate-x-[120%] motion-reduce:hidden"
        style={{
          transitionDuration: `${duration}ms`,
          backgroundImage: `linear-gradient(${angle}deg, transparent 35%, color-mix(in oklab, var(--accent) 22%, transparent) 50%, transparent 65%)`,
        }}
      />
    </div>
  );
}

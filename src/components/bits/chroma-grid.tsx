"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * ChromaGrid (reactbits.dev) — the grid sits desaturated and dimmed until the
 * cursor passes over it, where a soft radial window restores full colour.
 *
 * The desaturation lives in one masked overlay above the cards, so it costs a
 * single composited layer for the whole grid instead of a filter per card. The
 * overlay never intercepts pointer events, so every link underneath stays
 * clickable, and on touch or reduced-motion the grid renders in full colour
 * with no overlay at all.
 */
export function ChromaGrid({
  children,
  className,
  radius = 280,
}: {
  children: React.ReactNode;
  className?: string;
  radius?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState({ x: -9999, y: -9999 });
  const [enabled, setEnabled] = React.useState(false);

  React.useEffect(() => {
    setEnabled(
      window.matchMedia("(pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  const mask = `radial-gradient(circle ${radius}px at ${pos.x}px ${pos.y}px, transparent 0%, transparent 30%, black 75%)`;

  return (
    <div
      ref={ref}
      onPointerMove={enabled ? onMove : undefined}
      onPointerLeave={() => setPos({ x: -9999, y: -9999 })}
      className={cn("relative", className)}
    >
      {children}
      {enabled && (
        // Desaturate hard, dim barely: the overlay sits on top of real body
        // copy, and brightness is what eats contrast. At these values the
        // muted text under it still clears 4.5:1 in both themes.
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30 backdrop-saturate-[0.45] backdrop-brightness-[0.98] dark:backdrop-brightness-[0.9]"
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        />
      )}
    </div>
  );
}

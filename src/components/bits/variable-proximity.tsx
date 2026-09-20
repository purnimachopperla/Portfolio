"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * VariableProximity (reactbits.dev) — each letter's weight and optical size
 * respond to how close the cursor is, so the headline appears to thicken under
 * the pointer and thin out behind it.
 *
 * This works because the display face (Fraunces) is a real variable font: it's
 * one animated axis value per glyph, not a swap between two static weights, so
 * there is no reflow and nothing to preload. The `WONK` axis is pushed at the
 * same time, which tilts the letterforms slightly — that's what makes it read
 * as a material reacting rather than text getting bolder.
 *
 * Positions are measured once per resize (not per frame) and everything is
 * written inside one rAF, so a 40-character headline costs one layout pass at
 * rest instead of one per pointer move.
 */
export function VariableProximity({
  text,
  className,
  radius = 180,
  fromWeight = 300,
  toWeight = 900,
  as = "span",
}: {
  text: string;
  className?: string;
  /** px radius of influence around the pointer */
  radius?: number;
  fromWeight?: number;
  toWeight?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}) {
  const rootRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const letters = Array.from(
      root.querySelectorAll<HTMLElement>("[data-vp-letter]")
    );
    if (!letters.length) return;

    let centers: Array<{ x: number; y: number }> = [];
    const measure = () => {
      centers = letters.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(root);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);

    const pointer = { x: -9999, y: -9999 };
    let frame = 0;
    let dirty = false;

    const render = () => {
      frame = 0;
      dirty = false;
      for (let i = 0; i < letters.length; i++) {
        const c = centers[i];
        if (!c) continue;
        const d = Math.hypot(c.x - pointer.x, c.y - pointer.y);
        const t = Math.max(0, 1 - d / radius);
        // Ease the falloff so the effect has a soft shoulder instead of a
        // visible circular edge sweeping through the text.
        const eased = t * t * (3 - 2 * t);
        const wght = Math.round(fromWeight + (toWeight - fromWeight) * eased);
        const opsz = Math.round(9 + 135 * eased);
        letters[i].style.fontVariationSettings = `"wght" ${wght}, "opsz" ${opsz}, "SOFT" ${(
          eased * 60
        ).toFixed(1)}, "WONK" ${eased > 0.6 ? 1 : 0}`;
      }
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!dirty) {
        dirty = true;
        frame = requestAnimationFrame(render);
      }
    };

    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      if (!dirty) {
        dirty = true;
        frame = requestAnimationFrame(render);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [text, radius, fromWeight, toWeight]);

  const Tag = as as React.ElementType;

  return (
    <Tag ref={rootRef} className={cn("font-display", className)}>
      {/* One readable string for assistive tech; the per-letter spans are
          presentation only. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/(\s+)/).filter((w) => w !== "").map((word, w) =>
          /^\s+$/.test(word) ? (
            <span key={w}> </span>
          ) : (
            <span key={w} className="inline-block whitespace-nowrap">
              {Array.from(word).map((ch, i) => (
                <span
                  key={i}
                  data-vp-letter
                  className="inline-block transition-[font-variation-settings] duration-200 ease-out"
                  style={{ fontVariationSettings: `"wght" ${fromWeight}, "opsz" 9` }}
                >
                  {ch}
                </span>
              ))}
            </span>
          )
        )}
      </span>
    </Tag>
  );
}

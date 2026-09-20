"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * DotGrid (reactbits.dev) — a field of dots that the cursor pushes aside and
 * lights up, each dot springing back to its lattice position.
 *
 * Drawn on a single canvas: a few thousand DOM nodes would be unusable, one
 * canvas is one composited layer. The loop only runs while the grid is on
 * screen and the tab is visible, and never starts at all for touch pointers or
 * reduced-motion, where the section reads as a still texture.
 */
export function DotGrid({
  className,
  spacing = 26,
  dotSize = 2,
  proximity = 130,
  shockRadius = 220,
}: {
  className?: string;
  spacing?: number;
  dotSize?: number;
  /** px radius within which dots light up and are displaced */
  proximity?: number;
  /** px radius of the click shockwave */
  shockRadius?: number;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    type Dot = { ox: number; oy: number; x: number; y: number; vx: number; vy: number };
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * spacing;
          const y = r * spacing;
          dots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
        }
      }
    };
    build();

    const ro = new ResizeObserver(build);
    ro.observe(host);

    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(host);

    const pointer = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onDown = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      for (const d of dots) {
        const dx = d.x - cx;
        const dy = d.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > shockRadius) continue;
        const force = (1 - dist / shockRadius) * 12;
        d.vx += (dx / dist) * force;
        d.vy += (dy / dist) * force;
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    host.addEventListener("pointerleave", onLeave);

    const styles = getComputedStyle(document.documentElement);
    let baseColor = styles.getPropertyValue("--border-strong").trim() || "#d8cbb8";
    let liveColor = styles.getPropertyValue("--accent").trim() || "#f97316";
    // Theme can flip while the grid is mounted; re-read on class changes.
    const mo = new MutationObserver(() => {
      const s = getComputedStyle(document.documentElement);
      baseColor = s.getPropertyValue("--border-strong").trim() || baseColor;
      liveColor = s.getPropertyValue("--accent").trim() || liveColor;
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let frame = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      for (const d of dots) {
        // Cursor repulsion.
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        let glow = 0;

        if (dist < proximity) {
          glow = 1 - dist / proximity;
          const push = glow * 1.4;
          d.vx += (dx / (dist || 1)) * push;
          d.vy += (dy / (dist || 1)) * push;
        }

        // Spring back to the lattice.
        d.vx += (d.ox - d.x) * 0.06;
        d.vy += (d.oy - d.y) * 0.06;
        d.vx *= 0.86;
        d.vy *= 0.86;
        d.x += d.vx;
        d.y += d.vy;

        ctx.fillStyle = glow > 0.02 ? liveColor : baseColor;
        ctx.globalAlpha = 0.35 + glow * 0.65;
        ctx.beginPath();
        ctx.arc(d.x, d.y, dotSize * (1 + glow * 0.9), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [spacing, dotSize, proximity, shockRadius]);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

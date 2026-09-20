"use client";

import * as React from "react";

/**
 * ClickSpark (reactbits.dev) — a short burst of lines fires from every click,
 * anywhere on the page. Drawn on one full-viewport canvas rather than DOM
 * nodes, so a rapid-fire clicker never thrashes layout.
 *
 * Purely decorative: the canvas is pointer-events:none and aria-hidden, and
 * the whole effect is skipped under prefers-reduced-motion.
 */
export function ClickSpark({
  sparkCount = 9,
  sparkRadius = 16,
  sparkLength = 10,
  duration = 420,
}: {
  sparkCount?: number;
  sparkRadius?: number;
  sparkLength?: number;
  duration?: number;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    type Spark = { x: number; y: number; angle: number; start: number };
    let sparks: Spark[] = [];
    let frame = 0;

    const accent = () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim() || "#f97316";

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!sparks.length) return;

      const color = accent();
      ctx.lineCap = "round";
      ctx.strokeStyle = color;

      sparks = sparks.filter((s) => {
        const t = (now - s.start) / duration;
        if (t >= 1) return false;

        const eased = easeOut(t);
        const dist = eased * sparkRadius * 2.2;
        const len = sparkLength * (1 - eased);

        const x1 = s.x + dist * Math.cos(s.angle);
        const y1 = s.y + dist * Math.sin(s.angle);
        const x2 = s.x + (dist + len) * Math.cos(s.angle);
        const y2 = s.y + (dist + len) * Math.sin(s.angle);

        ctx.globalAlpha = 1 - eased;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });
      ctx.globalAlpha = 1;
    };
    frame = requestAnimationFrame(draw);

    const onClick = (e: MouseEvent) => {
      const now = performance.now();
      const jitter = Math.random() * Math.PI;
      for (let i = 0; i < sparkCount; i++) {
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          angle: (2 * Math.PI * i) / sparkCount + jitter,
          start: now,
        });
      }
    };
    window.addEventListener("pointerdown", onClick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onClick);
    };
  }, [sparkCount, sparkRadius, sparkLength, duration]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] h-full w-full"
    />
  );
}

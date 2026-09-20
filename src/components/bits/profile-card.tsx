"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * ProfileCard (reactbits.dev) — a holographic portrait card: the card tilts
 * toward the cursor while a specular sheen and a chromatic shimmer track the
 * same position, which is what sells the "physical object" illusion.
 *
 * Tilt is pointer-driven only; on touch and under reduced motion it renders as
 * a flat card, which is the correct still frame.
 */
export function ProfileCard({
  children,
  className,
  max = 12,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const [active, setActive] = React.useState(false);

  const spring = SPRING.soft;
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);

  const sheen = useTransform(
    [px, py],
    ([x, y]: number[]) =>
      `radial-gradient(420px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.35), transparent 60%)`
  );
  const holo = useTransform(
    [px, py],
    ([x, y]: number[]) =>
      `radial-gradient(520px circle at ${x * 100}% ${y * 100}%, color-mix(in oklab, var(--accent) 60%, transparent), transparent 55%)`
  );

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
    setActive(false);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setActive(true);
      }}
      onPointerLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className={cn(
        "relative [transform-style:preserve-3d] motion-reduce:!rotate-0",
        className
      )}
    >
      {children}

      {/* Specular highlight */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300 motion-reduce:hidden"
        style={{ opacity: active ? 1 : 0, backgroundImage: sheen }}
      />
      {/* Chromatic shimmer — the "holo" layer */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] mix-blend-color-dodge transition-opacity duration-300 motion-reduce:hidden"
        style={{ opacity: active ? 0.4 : 0, backgroundImage: holo }}
      />
    </motion.div>
  );
}

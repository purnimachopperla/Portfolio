"use client";

import * as React from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  useAnimationFrame,
  useMotionValue,
  wrap,
} from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * ScrollVelocity (reactbits.dev) — a marquee row whose speed and direction are
 * driven by scroll velocity: scroll down and the band accelerates forward,
 * scroll up and it reverses. The signature kinetic-type band.
 *
 * Decorative by definition, so the whole row is aria-hidden; the skills it
 * lists are also rendered as real text on the About page.
 */
export function ScrollVelocity({
  children,
  baseVelocity = 40,
  className,
  rowClassName,
}: {
  children: React.ReactNode;
  /** px/sec at rest */
  baseVelocity?: number;
  className?: string;
  rowClassName?: string;
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], {
    clamp: false,
  });

  const reduced = React.useRef(false);
  React.useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Four copies means the -25%..0% wrap is always covered, whatever the width.
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`);
  const direction = React.useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduced.current) return;
    let moveBy = direction.current * baseVelocity * (delta / 1000);

    const factor = velocityFactor.get();
    if (factor < 0) direction.current = -1;
    else if (factor > 0) direction.current = 1;

    moveBy += moveBy * factor;
    baseX.set(baseX.get() + moveBy * 0.03);
  });

  return (
    <div
      aria-hidden
      className={cn("relative w-full overflow-hidden", className)}
    >
      <motion.div className={cn("flex whitespace-nowrap", rowClassName)} style={{ x }}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex shrink-0 items-center">
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";
import { ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/** Curtain lifetime (ms). Must outlast the wipe below. */
const CURTAIN_MS = 750;

/**
 * Route transition — panels wipe up off the new page as it arrives.
 *
 * Three rules here, each one learned from a way this broke:
 *
 * 1. **Page content is never animated from `opacity: 0`.** It used to enter on
 *    a JS-driven opacity tween; when that tween was interrupted mid-flight the
 *    wrapper stuck at ~0.4 *permanently*, leaving the whole site washed out
 *    with no way to recover. The arrival is now a transform-only CSS animation
 *    — if it stalls, or never runs at all, the content is still fully opaque
 *    and readable. Nothing decorative may ever gate legibility.
 *
 * 2. **It never runs on first load.** A full-bleed panel paints the moment it
 *    mounts, so a slow hydration would show a solid colour instead of the page.
 *
 * 3. **The curtain unmounts on a timer, not an animation callback.** If the
 *    main thread stalls mid-wipe, the panels must not sit there opaque.
 *
 * The App Router unmounts the old tree before the new one paints, so this is
 * enter-only. Content is never removed from the DOM, so crawlers and screen
 * readers always get the full page, and everything is skipped under reduced
 * motion.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [enabled, setEnabled] = React.useState(false);
  const [curtain, setCurtain] = React.useState<string | null>(null);
  const firstRender = React.useRef(true);

  React.useEffect(() => setEnabled(!prefersReducedMotion()), []);

  React.useEffect(() => {
    // Skip the very first pathname — that's the initial load, not a transition.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!enabled) return;

    setCurtain(pathname);
    const clear = window.setTimeout(() => setCurtain(null), CURTAIN_MS);
    return () => window.clearTimeout(clear);
  }, [pathname, enabled]);

  // ScrollTriggers created on the previous route are stale after navigation.
  React.useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 240);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return (
    <>
      {/* `key` restarts the CSS animation on each route. No opacity — see (1). */}
      <div key={pathname} className="page-enter">
        {children}
      </div>

      {enabled && curtain && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[90] grid grid-cols-2"
        >
          {[0, 1].map((i) => (
            <motion.span
              key={`${curtain}-${i}`}
              className="h-full w-full origin-top bg-accent"
              initial={{ scaleY: 1 }}
              animate={{ scaleY: 0 }}
              transition={{ duration: 0.55, ease: EASE.inOut, delay: i * 0.05 }}
            />
          ))}
        </div>
      )}
    </>
  );
}

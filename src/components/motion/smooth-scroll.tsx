"use client";

import * as React from "react";
import Lenis from "lenis";
import { registerGsap, gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * Momentum smooth-scroll (Lenis) wired into GSAP ScrollTrigger. This is the
 * backbone of the scroll-driven motion across the site — every ScrollTrigger
 * reads Lenis' virtual scroll position so pinning and parallax stay in sync.
 *
 * Disabled entirely when the user prefers reduced motion (native scroll).
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    registerGsap();
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    // Drive Lenis from GSAP's ticker for a single synchronized rAF loop.
    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000); // gsap secs → Lenis ms
    gsap.ticker.add(raf);

    // Refresh once the first paint settles (fonts/images shift layout).
    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 300);
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(raf);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}

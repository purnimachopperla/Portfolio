/**
 * Central GSAP setup. Registers plugins exactly once and exposes helpers so
 * every animation component shares one source of truth. Client-only.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  // Keep ScrollTrigger in sync with Lenis' virtual scroll position; the Lenis
  // provider calls ScrollTrigger.update() on every frame.
  registered = true;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger };

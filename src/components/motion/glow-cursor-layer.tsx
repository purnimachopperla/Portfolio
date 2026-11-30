"use client";

import dynamic from "next/dynamic";
import * as React from "react";

const GlowCursor = dynamic(
  () => import("@/components/bits/glow-cursor"),
  { ssr: false, loading: () => null }
) as React.ComponentType<Record<string, unknown>>;

/**
 * Loads the React Bits fluid pointer light only when the hero is on screen and
 * the visitor has a fine pointer. The native cursor stays visible and usable.
 */
export function GlowCursorLayer() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!finePointer || reducedMotion) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "80px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {ready ? (
        <GlowCursor
          color="#a84327"
          intensity={0.32}
          trailWidth={1.5}
          linger={0.5}
          glow={0.3}
          hotspot={0.18}
          followSpeed={0.72}
          grain={0}
          clickBurst={false}
          quality="low"
          theme="light"
          maxDevicePixelRatio={1}
          className="absolute inset-0"
          style={{ width: "100%", height: "100%" }}
        />
      ) : null}
    </div>
  );
}

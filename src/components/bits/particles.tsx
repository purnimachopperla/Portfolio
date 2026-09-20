"use client";

import * as React from "react";
import { Renderer, Program, Mesh, Geometry } from "ogl";
import { useTheme } from "next-themes";
import { prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Particles (reactbits.dev) — a slow drifting dust field rendered as GL points.
 *
 * Every particle lives in one buffer and one draw call: a few hundred absolutely
 * positioned divs would each be a composited layer, and the browser would spend
 * the frame on layout instead of pixels.
 *
 * Particles carry a fake depth so they parallax against the pointer at
 * different rates — that's the whole illusion, and it costs one uniform.
 */
const VERT = /* glsl */ `#version 100
attribute vec3 position;
attribute float aRandom;

uniform float uTime;
uniform vec2 uPointer;
uniform float uSize;

varying float vAlpha;

void main() {
  vec3 p = position;

  // Each particle drifts on its own phase so the field never pulses in sync.
  float t = uTime * 0.2 + aRandom * 6.2831;
  p.x += sin(t) * 0.05;
  p.y += cos(t * 0.87) * 0.05;

  // z is depth in 0..1 — nearer particles are bigger, brighter, and shift
  // further with the pointer.
  float depth = 0.35 + p.z * 0.65;
  p.xy += uPointer * depth * 0.06;

  gl_Position = vec4(p.xy, 0.0, 1.0);
  gl_PointSize = uSize * mix(0.6, 1.8, aRandom) * depth;
  vAlpha = mix(0.10, 0.55, aRandom) * depth;
}`;

const FRAG = /* glsl */ `#version 100
precision highp float;

uniform vec3 uColor;
varying float vAlpha;

void main() {
  // Round the square point sprite off into a soft disc.
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;
  gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vAlpha);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function Particles({
  count: requestedCount = 260,
  size = 3.2,
  color,
  className,
}: {
  count?: number;
  /** base point size in px (scaled per particle) */
  size?: number;
  color?: string;
  className?: string;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const tint = color ?? (resolvedTheme === "dark" ? "#fb923c" : "#ea580c");

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host || !mounted || prefersReducedMotion()) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
    } catch {
      return; // No WebGL — the section stands on its own without dust.
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.appendChild(canvas);

    // Phones have a fraction of the fill rate and are usually on battery, and
    // a dust field is background texture — nobody counts the specks. Halving
    // the count below the tablet breakpoint is free.
    const isSmall = window.matchMedia("(max-width: 768px)").matches;
    const count = isSmall ? Math.round(requestedCount / 2) : requestedCount;

    const position = new Float32Array(count * 3);
    const random = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      position[i * 3 + 0] = Math.random() * 2 - 1; // x in clip space
      position[i * 3 + 1] = Math.random() * 2 - 1; // y in clip space
      position[i * 3 + 2] = Math.random(); // depth 0..1
      random[i] = Math.random();
    }

    const geometry = new Geometry(gl, {
      position: { size: 3, data: position },
      aRandom: { size: 1, data: random },
    });

    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: [0, 0] },
        uSize: { value: size },
        uColor: { value: hexToRgb(tint) },
      },
      transparent: true,
      depthTest: false,
    });

    const mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (w && h) renderer.setSize(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(host);

    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      target.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let frame = 0;
    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;

      // Ease toward the pointer so the field glides instead of snapping.
      const u = program.uniforms.uPointer.value as number[];
      u[0] += (target.x - u[0]) * 0.04;
      u[1] += (target.y - u[1]) * 0.04;

      program.uniforms.uTime.value = t * 0.001;
      renderer.render({ scene: mesh });
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [mounted, requestedCount, size, tint]);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
    />
  );
}

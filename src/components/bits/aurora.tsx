"use client";

import * as React from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";
import { useTheme } from "next-themes";
import { prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Aurora (reactbits.dev) — a WebGL aurora ribbon rendered on a full-screen
 * triangle with simplex-noise displacement. Tuned to the warm amber brand
 * rather than the stock purple so it reads as *this* site's light, not a
 * pasted-in effect.
 *
 * Bails out entirely (renders nothing) for reduced-motion users and when the
 * GPU has no WebGL context — the section underneath must stand on its own.
 */
const VERT = /* glsl */ `#version 100
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAG = /* glsl */ `#version 100
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform float uAmplitude;
uniform float uBlend;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                     -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = vUv;

  // Three-stop horizontal colour ramp.
  vec3 ramp = uv.x < 0.5
    ? mix(uColorA, uColorB, uv.x / 0.5)
    : mix(uColorB, uColorC, (uv.x - 0.5) / 0.5);

  float height = snoise(vec2(uv.x * 2.0, uTime * 0.08)) * 0.5 * uAmplitude;
  height = exp(height);
  height = uv.y * 2.0 - height + 0.2;

  float intensity = 0.6 * height;
  float mid = 0.20;
  float alpha = smoothstep(mid - uBlend * 0.5, mid + uBlend * 0.5, intensity);

  gl_FragColor = vec4(intensity * ramp * alpha, alpha);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export type AuroraProps = {
  /** Three hex stops, left → right. */
  colorStops?: [string, string, string];
  amplitude?: number;
  blend?: number;
  speed?: number;
  className?: string;
};

export function Aurora({
  colorStops,
  amplitude = 1.0,
  blend = 0.5,
  speed = 1,
  className,
}: AuroraProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  // Warm brand stops; the dark set glows hotter because it sits on near-black.
  const stops: [string, string, string] =
    colorStops ??
    (resolvedTheme === "dark"
      ? ["#f97316", "#fb923c", "#e11d48"]
      : ["#fdba74", "#f97316", "#fb7185"]);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host || !mounted || prefersReducedMotion()) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        // A full-screen fragment shader at native DPR is pure waste on a 3x
        // phone panel — the aurora is a soft gradient, so capping resolution
        // is invisible and roughly halves the per-frame GPU cost.
        dpr: Math.min(window.devicePixelRatio || 1, 1.5),
      });
    } catch {
      return; // No WebGL — the section still reads fine without it.
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.appendChild(canvas);

    const [a, b, c] = stops.map(hexToRgb);
    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uAmplitude: { value: amplitude },
        uBlend: { value: blend },
        uColorA: { value: a },
        uColorB: { value: b },
        uColorC: { value: c },
      },
    });

    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (w && h) renderer.setSize(w, h);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Pause the loop when the hero scrolls out of view — an off-screen shader
    // burning GPU is the classic "award-winning site kills your battery" bug.
    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(host);

    let frame = 0;
    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      program.uniforms.uTime.value = (t * 0.001) * speed;
      renderer.render({ scene: mesh });
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, resolvedTheme, amplitude, blend, speed, stops.join()]);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-0", className)}
    />
  );
}

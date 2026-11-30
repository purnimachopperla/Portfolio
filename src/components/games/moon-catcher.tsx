"use client";

import * as React from "react";
import { Play, RotateCcw, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Moon Catcher — the small game on the 404 page.
 *
 * On-brand rather than generic: "Purnima" means full moon, so the thing you
 * catch is the site's own logo. A Snake clone would have been quicker and said
 * nothing.
 *
 * Deliberate constraints:
 * - **Never autoplays.** It starts on an explicit press, so a visitor who hit
 *   a dead link isn't ambushed by motion — which also settles the
 *   reduced-motion question without disabling the game for anyone who wants it.
 * - **Three input methods**, because a 404 is reached from anywhere: arrow
 *   keys / A-D, mouse, and touch drag.
 * - **Fixed-timestep logic.** Movement is driven by elapsed milliseconds, not
 *   frame count, so the game runs at the same speed on a 60Hz laptop and a
 *   144Hz monitor. Frame-count movement is why so many small canvas games are
 *   unplayably fast on good hardware.
 * - Loop stops on unmount, on tab-hide, and on game over. Nothing keeps
 *   burning rAF behind a hidden tab.
 */

const WORLD = { w: 480, h: 360 };
const BASKET = { w: 74, h: 12, y: WORLD.h - 30 };
const MOON_R = 13;
const START_SPEED = 95; // px per second
const SPEED_STEP = 9; // added per catch
const SPAWN_MS = 900;
const LIVES = 3;
const STORAGE_KEY = "purnima:moon-catcher-best";

type Moon = { x: number; y: number; vy: number; rot: number };
type Phase = "idle" | "playing" | "over";

export function MoonCatcher({ className }: { className?: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [score, setScore] = React.useState(0);
  const [lives, setLives] = React.useState(LIVES);
  const [best, setBest] = React.useState(0);

  // Mutable game state lives in refs: touching React state per frame would
  // re-render the tree 60 times a second for no reason.
  const state = React.useRef({
    basketX: WORLD.w / 2,
    targetX: WORLD.w / 2,
    moons: [] as Moon[],
    speed: START_SPEED,
    lastSpawn: 0,
    score: 0,
    lives: LIVES,
    keys: { left: false, right: false },
  });

  React.useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(STORAGE_KEY)) || 0);
    } catch {
      /* private mode — a high score is not worth an error boundary */
    }
  }, []);

  const commitBest = React.useCallback((value: number) => {
    setBest((prev) => {
      if (value <= prev) return prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(value));
      } catch {
        /* ignore */
      }
      return value;
    });
  }, []);

  const start = React.useCallback(() => {
    const s = state.current;
    s.basketX = WORLD.w / 2;
    s.targetX = WORLD.w / 2;
    s.moons = [];
    s.speed = START_SPEED;
    s.lastSpawn = 0;
    s.score = 0;
    s.lives = LIVES;
    setScore(0);
    setLives(LIVES);
    setPhase("playing");
  }, []);

  // ---- input -------------------------------------------------------------
  React.useEffect(() => {
    if (phase !== "playing") return;

    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") {
        state.current.keys.left = true;
        e.preventDefault();
      }
      if (k === "arrowright" || k === "d") {
        state.current.keys.right = true;
        e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") state.current.keys.left = false;
      if (k === "arrowright" || k === "d") state.current.keys.right = false;
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [phase]);

  const pointerTo = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    state.current.targetX = ((clientX - rect.left) / rect.width) * WORLD.w;
  };

  // ---- loop --------------------------------------------------------------
  React.useEffect(() => {
    if (phase !== "playing") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WORLD.w * dpr;
    canvas.height = WORLD.h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const css = getComputedStyle(document.documentElement);
    const accent = css.getPropertyValue("--accent").trim() || "#f97316";
    const ink = css.getPropertyValue("--foreground").trim() || "#1c1917";
    const line = css.getPropertyValue("--border").trim() || "#e7ddd0";

    let frame = 0;
    let prev = performance.now();
    let elapsed = 0;
    let running = true;

    const loop = (now: number) => {
      if (!running) return;
      frame = requestAnimationFrame(loop);

      // Clamp dt so returning to a backgrounded tab doesn't teleport every
      // moon past the basket in one giant step.
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      elapsed += dt * 1000;

      const s = state.current;

      // Basket: keys nudge the target, pointer sets it directly.
      if (s.keys.left) s.targetX -= 420 * dt;
      if (s.keys.right) s.targetX += 420 * dt;
      s.targetX = Math.max(BASKET.w / 2, Math.min(WORLD.w - BASKET.w / 2, s.targetX));
      s.basketX += (s.targetX - s.basketX) * Math.min(1, 14 * dt);

      if (elapsed - s.lastSpawn > SPAWN_MS) {
        s.lastSpawn = elapsed;
        s.moons.push({
          x: MOON_R + Math.random() * (WORLD.w - MOON_R * 2),
          y: -MOON_R,
          vy: s.speed,
          rot: Math.random() * Math.PI,
        });
      }

      for (let i = s.moons.length - 1; i >= 0; i--) {
        const m = s.moons[i];
        m.y += m.vy * dt;
        m.rot += dt * 1.5;

        const caught =
          m.y + MOON_R >= BASKET.y &&
          m.y - MOON_R <= BASKET.y + BASKET.h &&
          Math.abs(m.x - s.basketX) <= BASKET.w / 2 + MOON_R * 0.6;

        if (caught) {
          s.moons.splice(i, 1);
          s.score += 1;
          s.speed += SPEED_STEP;
          setScore(s.score);
          continue;
        }
        if (m.y - MOON_R > WORLD.h) {
          s.moons.splice(i, 1);
          s.lives -= 1;
          setLives(s.lives);
          if (s.lives <= 0) {
            running = false;
            commitBest(s.score);
            setPhase("over");
            return;
          }
        }
      }

      // ---- draw ----
      ctx.clearRect(0, 0, WORLD.w, WORLD.h);

      ctx.strokeStyle = line;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, BASKET.y + BASKET.h + 8);
      ctx.lineTo(WORLD.w, BASKET.y + BASKET.h + 8);
      ctx.stroke();

      for (const m of s.moons) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(m.x, m.y, MOON_R, 0, Math.PI * 2);
        ctx.fill();
        // The logo's lit limb, so the falling thing reads as the site's moon.
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.beginPath();
        ctx.arc(m.x + 3, m.y - 3, MOON_R * 0.62, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.roundRect(s.basketX - BASKET.w / 2, BASKET.y, BASKET.w, BASKET.h, 6);
      ctx.fill();
    };

    frame = requestAnimationFrame(loop);

    const onVisibility = () => {
      // Reset the clock on return so the clamp above has a sane starting point.
      prev = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [phase, commitBest]);

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-3 flex items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-4">
          <span className="font-mono tabular-nums">
            Score <span className="font-semibold text-foreground">{score}</span>
          </span>
          <span role="img" className="flex items-center gap-1" aria-label={`${lives} lives left`}>
            {Array.from({ length: LIVES }).map((_, i) => (
              <span
                key={i}
                aria-hidden
                className={cn(
                  "size-2.5 rounded-full",
                  i < lives ? "bg-accent" : "bg-border"
                )}
              />
            ))}
          </span>
        </div>
        {best > 0 && (
          <span className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <Trophy className="size-3.5" aria-hidden />
            best {best}
          </span>
        )}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface">
        <canvas
          ref={canvasRef}
          width={WORLD.w}
          height={WORLD.h}
          role="img"
          aria-label="Moon Catcher game board"
          className="block w-full touch-none"
          style={{ aspectRatio: `${WORLD.w} / ${WORLD.h}` }}
          onPointerMove={(e) => phase === "playing" && pointerTo(e.clientX)}
          onPointerDown={(e) => phase === "playing" && pointerTo(e.clientX)}
        />

        {phase !== "playing" && (
          <div className="absolute inset-0 grid place-items-center bg-surface/85 p-6 text-center backdrop-blur-sm">
            <div>
              <p className="font-display text-xl font-medium">
                {phase === "over" ? "Out of moons" : "Moon Catcher"}
              </p>
              <p className="mx-auto mt-1.5 max-w-xs text-sm text-muted-foreground">
                {phase === "over" ? (
                  <>
                    You caught <span className="font-semibold text-foreground">{score}</span>
                    {score === 1 ? " moon" : " moons"}.
                    {score >= best && score > 0 ? " That's a new best." : ""}
                  </>
                ) : (
                  "Catch the falling moons. Arrow keys, or drag."
                )}
              </p>
              <button
                type="button"
                onClick={start}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                {phase === "over" ? (
                  <>
                    <RotateCcw className="size-4" aria-hidden />
                    Play again
                  </>
                ) : (
                  <>
                    <Play className="size-4" aria-hidden />
                    Play
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        Arrow keys or A/D on a keyboard · drag anywhere on the board on touch
      </p>
    </div>
  );
}

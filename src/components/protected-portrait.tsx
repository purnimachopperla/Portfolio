"use client";

import * as React from "react";
import {
  OUTPUT,
  PERMUTATION,
  TILE,
  TILE_COUNT,
  tileToXY,
} from "@/lib/portrait-scramble";
import { cn } from "@/lib/utils";

/**
 * Portrait rendered to a canvas from scrambled tiles.
 *
 * `/api/portrait` sends the photo cut into a grid and shuffled. This fetches
 * that, draws each tile back into its correct place, and throws the source
 * away. The finished picture only ever exists as canvas pixels — there is no
 * `<img>` element anywhere holding it.
 *
 * What that buys, concretely:
 *  - Right-click offers no "Save image as" (a canvas isn't an image element).
 *  - Dragging it to the desktop produces nothing.
 *  - "Copy image" and "Open image in new tab" don't apply.
 *  - Saving the network request, or hotlinking the URL, yields the jumble.
 *  - An image scraper following `<img src>` finds no portrait at all.
 *
 * What it does not buy, said plainly: **a screenshot still works**, because
 * screenshots are taken by the operating system and no web page can see or
 * prevent one. And this is obfuscation — the permutation is in the bundle, so
 * it is reversible by anyone determined enough to read it.
 *
 * Accessibility is preserved: the canvas carries `role="img"` and the same
 * alt text the `<img>` had, so screen readers are unaffected.
 */
export function ProtectedPortrait({
  alt,
  className,
  priority = false,
}: {
  alt: string;
  className?: string;
  /** Fetch immediately rather than waiting for the element to near the viewport. */
  priority?: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [status, setStatus] = React.useState<"loading" | "ready" | "failed">(
    "loading"
  );

  React.useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    if (!host) return;

    const draw = async () => {
      try {
        const img = new Image();
        // Same-origin, but be explicit so the canvas is never tainted.
        img.crossOrigin = "anonymous";
        img.decoding = "async";

        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("portrait fetch failed"));
          img.src = "/api/portrait";
        });

        if (cancelled) return;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) throw new Error("no canvas");

        /*
          Tiles are drawn 1:1 — the canvas is exactly the source size and CSS
          scales the finished result.

          Drawing each tile scaled (by devicePixelRatio) made canvas's
          bilinear filter sample right at the tile edges, and because each
          tile is its own source rectangle the filter has no neighbouring
          pixels to blend with. Every boundary picked up a one-pixel seam, and
          they lined up into a visible grid over the photo. At 1:1 there is no
          interpolation, so the reassembly is pixel-exact. The browser then
          scales the whole canvas as one image, which has no internal edges to
          betray. At 660x798 displayed near 320px wide it is still ~2x.
        */
        canvas.width = OUTPUT.width;
        canvas.height = OUTPUT.height;
        ctx.imageSmoothingEnabled = false;

        for (let i = 0; i < TILE_COUNT; i++) {
          const from = tileToXY(PERMUTATION[i]); // where it sits in the jumble
          const to = tileToXY(i); // where it belongs
          ctx.drawImage(
            img,
            from.x,
            from.y,
            TILE.width,
            TILE.height,
            to.x,
            to.y,
            TILE.width,
            TILE.height
          );
        }

        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    };

    if (priority) {
      draw();
      return () => {
        cancelled = true;
      };
    }

    // Otherwise wait until it's near the viewport, so a portrait far down the
    // page doesn't cost a request on load.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          draw();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(host);

    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [priority]);

  const block = (e: React.SyntheticEvent) => {
    e.preventDefault();
    return false;
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: These handlers only block context-menu and drag copying of the protected portrait.
    <div
      ref={hostRef}
      className={cn("relative h-full w-full select-none", className)}
      onContextMenu={block}
      onDragStart={block}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        draggable={false}
        onContextMenu={block}
        onDragStart={block}
        className={cn(
          "h-full w-full object-cover transition-opacity duration-500 print:invisible",
          status === "ready" ? "opacity-100" : "opacity-0"
        )}
        style={{ WebkitUserSelect: "none", WebkitTouchCallout: "none" }}
      />

      {/* Placeholder while the tiles are still being assembled. */}
      {status !== "ready" && (
        <div
          aria-hidden
          className="absolute inset-0 bg-surface-muted"
        />
      )}

      {/* Transparent shield: a long-press lands here, not on the canvas. */}
      <div
        aria-hidden
        className="absolute inset-0 z-10"
        onContextMenu={block}
        onDragStart={block}
      />
    </div>
  );
}

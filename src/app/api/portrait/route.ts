import sharp from "sharp";
import {
  GRID,
  OUTPUT,
  PERMUTATION,
  TILE,
  TILE_COUNT,
  tileToXY,
} from "@/lib/portrait-scramble";

/**
 * Portrait, served scrambled.
 *
 * The photograph is never transmitted as a viewable image. It is resized to
 * web dimensions, sliced into a grid, and the tiles are emitted in a shuffled
 * order. The browser reassembles them onto a canvas (see ProtectedPortrait).
 *
 * The point: every one-click route to the original now yields a jumble.
 * "Save image as", dragging it to the desktop, "Copy image", "Open image in
 * new tab", hotlinking this URL, and any scraper that follows `<img src>` all
 * get the scrambled file. There is no `<img>` holding the real photo, because
 * the real photo only ever exists as pixels painted into a canvas.
 *
 * What this still cannot do — stated plainly rather than implied away:
 *  - It cannot stop a screenshot. That is the operating system's job and the
 *    page is never informed one happened.
 *  - It is obfuscation, not access control. The permutation ships in the
 *    client bundle because the browser needs it to draw, so someone who reads
 *    that bundle can reverse it.
 *
 * Also `noimageindex`, which keeps the portrait out of image search — the one
 * place a photo genuinely tends to escape to on its own.
 */
const R2_ORIGIN = (
  process.env.NEXT_PUBLIC_R2_PUBLIC_HOST ||
  "https://pub-8e6608047c1e4c119a3e0771fbe700e8.r2.dev"
).replace(/\/$/, "");

const SOURCE = `${R2_ORIGIN}/webp/Purnima.webp`;

export const runtime = "nodejs";
// Scrambling is ~36 composite operations; do it once a day, not per request.
export const revalidate = 86400;

let cached: Buffer | null = null;

async function buildScrambled(): Promise<Buffer> {
  if (cached) return cached;

  const upstream = await fetch(SOURCE, {
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(15_000),
  });
  if (!upstream.ok) throw new Error(`source ${upstream.status}`);

  const original = Buffer.from(await upstream.arrayBuffer());

  const base = await sharp(original)
    .resize(OUTPUT.width, OUTPUT.height, { fit: "cover", position: "top" })
    .toBuffer();

  // Cut every tile out of the resized image once.
  const tiles = await Promise.all(
    Array.from({ length: TILE_COUNT }, (_, i) => {
      const { x, y } = tileToXY(i);
      return sharp(base)
        .extract({ left: x, top: y, width: TILE.width, height: TILE.height })
        .toBuffer();
    })
  );

  // Place original tile i at scrambled slot PERMUTATION[i].
  const composites = tiles.map((input, i) => {
    const { x, y } = tileToXY(PERMUTATION[i]);
    return { input, left: x, top: y };
  });

  cached = await sharp({
    create: {
      width: OUTPUT.width,
      height: OUTPUT.height,
      channels: 3,
      background: { r: 0, g: 0, b: 0 },
    },
  })
    .composite(composites)
    /*
      Lossless, not quality 82.

      Scrambling turns every tile boundary into an image edge, which is where
      a lossy encoder spends its error budget. Reassembly then lines all of
      those artifacts up in the middle of the photo and they read as a faint
      grid over her face — worst of all across the flat black background,
      where any deviation is obvious.

      The source from R2 is already a lossy WebP, so encoding losslessly here
      reproduces it exactly rather than compressing twice: the reassembled
      canvas is pixel-identical to the resized source and there is no seam at
      all. ~200KB for one immutable, year-cached hero image is the right
      trade.
    */
    .webp({ lossless: true })
    .toBuffer();

  return cached;
}

export async function GET() {
  try {
    const body = await buildScrambled();

    return new Response(new Uint8Array(body), {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": "inline",
        "X-Robots-Tag": "noimageindex, noarchive",
        "X-Grid": `${GRID.cols}x${GRID.rows}`,
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}

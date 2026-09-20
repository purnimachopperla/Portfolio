/**
 * Tile permutation shared by the portrait route and the canvas that draws it.
 *
 * The portrait is sliced into a grid, the tiles are shuffled into a different
 * order server-side, and the browser puts them back. The consequence is that
 * the file travelling over the network — the one a "Save image as", a copied
 * image URL, or a peek at the network panel yields — is not the photograph.
 * It's a jumble.
 *
 * Be clear about what this is: **obfuscation, not encryption.** The
 * permutation below ships in the JavaScript bundle, because the browser needs
 * it to draw the picture. Anyone willing to read that bundle can undo the
 * shuffle, and anyone at all can still take a screenshot. What it defeats is
 * every one-click route to the original: right-click save, drag to desktop,
 * copy image, open image in new tab, and an image scraper following
 * `<img src>`. That is the honest ceiling for a public web page.
 */

/** Grid size. 6x6 keeps the tile count low enough to composite quickly. */
export const GRID = { cols: 6, rows: 6 } as const;

/**
 * Output dimensions, chosen so both axes divide evenly by the grid and the
 * 1140x1380 source aspect ratio is preserved (660/798 = 0.827).
 *
 * Also the delivered resolution: well under the original, so even a recovered
 * copy is a web-sized image rather than the print-quality master.
 */
export const OUTPUT = { width: 660, height: 798 } as const;

export const TILE = {
  width: OUTPUT.width / GRID.cols, // 110
  height: OUTPUT.height / GRID.rows, // 133
} as const;

export const TILE_COUNT = GRID.cols * GRID.rows;

/**
 * Deterministic shuffle (mulberry32). A fixed seed means the server and the
 * client derive the identical permutation without shipping a lookup table,
 * and the result is stable across deploys so caches stay valid.
 */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * `PERMUTATION[i]` is the scrambled slot holding original tile `i`.
 *
 * Built with a Fisher-Yates pass so every tile moves through a genuine
 * permutation rather than a rotation, which would be trivially spottable.
 */
export const PERMUTATION: number[] = (() => {
  const order = Array.from({ length: TILE_COUNT }, (_, i) => i);
  const rand = mulberry32(0x9e3779b9);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
})();

/** Grid coordinates of a tile index. */
export function tileToXY(index: number) {
  return {
    x: (index % GRID.cols) * TILE.width,
    y: Math.floor(index / GRID.cols) * TILE.height,
  };
}

/**
 * Portrait proxy.
 *
 * The portrait used to be referenced by its Cloudflare R2 URL, which meant the
 * page source handed every visitor a direct link to the full-resolution
 * original. Right-click blocking is pointless while that link is one
 * "View source" away.
 *
 * Serving it through this route means:
 *  - the R2 origin never appears in the HTML,
 *  - the only public path to the photo is one we control and can change,
 *  - `X-Robots-Tag: noimageindex` keeps it out of Google Images, which is the
 *    one place a portrait actually tends to escape to.
 *
 * This is still not DRM. The bytes reach the browser, so the bytes can be
 * saved. It removes the easy paths, nothing more.
 *
 * The upstream fetch is cached by Next for a day, so Render isn't re-fetching
 * R2 on every request, and the response is immutable for a year downstream.
 */
const R2_ORIGIN = (
  process.env.NEXT_PUBLIC_R2_PUBLIC_HOST ||
  "https://pub-8e6608047c1e4c119a3e0771fbe700e8.r2.dev"
).replace(/\/$/, "");

const SOURCE = `${R2_ORIGIN}/webp/Purnima.webp`;

export const revalidate = 86400;

export async function GET() {
  try {
    const upstream = await fetch(SOURCE, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(15_000),
    });

    if (!upstream.ok || !upstream.body) {
      return new Response(null, { status: 502 });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        // Display it; don't offer it as a file.
        "Content-Disposition": "inline",
        // Keep the portrait out of image search results.
        "X-Robots-Tag": "noimageindex, noarchive",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}

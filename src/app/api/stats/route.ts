import { NextResponse } from "next/server";
import { getAllStats } from "@/lib/scrapers";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

/**
 * Live coding stats.
 *
 * This route used to be statically cached (`export const revalidate = 3600`),
 * which meant the dashboard's Refresh button re-fetched a response Next had
 * already frozen — it span, returned byte-identical data with the same
 * `fetchedAt`, and looked broken. Caching now happens in one place we control:
 * the in-process TTL cache inside `getAllStats`.
 *
 * An explicit refresh bypasses that TTL, but is rate limited hard. Each call
 * fans out to five third-party sites, most of which are being scraped rather
 * than asked politely via an API — a refresh button anyone can hold down is a
 * fast route to having this server's IP blocked by LeetCode or CodeChef.
 * Over the limit we serve the cached payload instead of an error, so the
 * numbers never disappear from the page.
 */
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const wantsFresh = url.searchParams.get("refresh") === "1";

  let refreshed = false;
  let force = false;

  if (wantsFresh) {
    const rl = rateLimit(`stats-refresh:${getClientIp(req)}`, {
      limit: 3,
      windowMs: 10 * 60 * 1000,
    });
    force = rl.ok;
    refreshed = rl.ok;
  }

  try {
    const data = await getAllStats(force);

    return NextResponse.json(
      // `refreshed` tells the UI whether it actually got new numbers, so it can
      // say "showing cached data" rather than silently implying it refetched.
      { ...data, ...(wantsFresh ? { refreshed } : {}) },
      {
        headers: {
          "Cache-Control": wantsFresh
            ? // A forced refresh must not be served from any cache, or the
              // button is broken again one layer further out.
              "no-store, must-revalidate"
            : "public, s-maxage=1800, stale-while-revalidate=86400",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to assemble stats" },
      { status: 500 }
    );
  }
}

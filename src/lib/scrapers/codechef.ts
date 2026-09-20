import type { PlatformStat } from "@/lib/stats-types";
import { platformUsernames, socials } from "@/lib/data/profile";

const USER = platformUsernames.codechef;
const profileUrl = socials.find((s) => s.key === "codechef")!.url;

/**
 * CodeChef has no official public API. We fetch the profile HTML and parse
 * a few well-known markers. This is best-effort and cached aggressively;
 * on any change to their markup it fails gracefully (PRD §8).
 */
export async function getCodechefStats(): Promise<PlatformStat> {
  const base: Omit<PlatformStat, "ok"> = {
    platform: "codechef",
    label: "CodeChef",
    metrics: [],
    profileUrl,
  };

  try {
    const res = await fetch(profileUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; purnima-portfolio/1.0)",
      },
      next: { revalidate: 6 * 3600 },
    });
    if (!res.ok) throw new Error(`CodeChef ${res.status}`);
    const html = await res.text();

    // Rating value sits on the line after the opening tag → allow whitespace.
    const rating = matchNum(html, /class="rating-number"[^>]*>\s*(\d+)/);
    const stars = (html.match(/rating-star/g)?.length ?? 0) || undefined;
    const highest = matchNum(html, /Highest Rating\s*(\d+)/i);
    const solved = matchNum(html, /Total Problems Solved\s*:?\s*(\d+)/i);
    const globalRank = matchNum(html, /Global Rank[\s\S]*?<strong>(\d+)/i);

    const metrics: PlatformStat["metrics"] = [];
    if (rating != null) metrics.push({ label: "Current rating", value: rating });
    if (highest != null) metrics.push({ label: "Highest rating", value: highest });
    if (stars != null) metrics.push({ label: "Stars", value: `${stars}★` });
    if (solved != null) metrics.push({ label: "Problems solved", value: solved });
    if (globalRank != null)
      metrics.push({ label: "Global rank", value: globalRank });

    if (metrics.length === 0) throw new Error("Could not parse profile");

    return {
      ...base,
      ok: true,
      headline:
        rating != null ? { label: "Rating", value: rating } : undefined,
      metrics,
    };
  } catch (e) {
    return {
      ...base,
      ok: false,
      error: e instanceof Error ? e.message : "CodeChef unavailable",
    };
  }
}

function matchNum(html: string, re: RegExp): number | null {
  const m = html.match(re);
  return m ? Number(m[1]) : null;
}

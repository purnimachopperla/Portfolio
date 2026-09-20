import type { PlatformStat } from "@/lib/stats-types";
import { cachePolicy } from "./cache-policy";
import { platformUsernames, socials } from "@/lib/data/profile";

const USER = platformUsernames.codechef;
const profileUrl = socials.find((s) => s.key === "codechef")!.url;

/**
 * CodeChef has no official public API. We fetch the profile HTML and parse
 * a few well-known markers. This is best-effort and cached aggressively;
 * on any change to their markup it fails gracefully (PRD §8).
 */
export async function getCodechefStats(force = false): Promise<PlatformStat> {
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
      ...cachePolicy(force, 6 * 3600),
    });
    if (!res.ok) throw new Error(`CodeChef ${res.status}`);
    const html = await res.text();

    // Rating value sits on the line after the opening tag → allow whitespace.
    const rating = matchNum(html, /class="rating-number"[^>]*>\s*(\d+)/);
    const highest = matchNum(html, /Highest Rating\s*(\d+)/i);
    const solved = matchNum(html, /Total Problems Solved\s*:?\s*(\d+)/i);

    /*
     * `rating-star` is the *container* class, and it appears exactly once —
     * counting it always produced "1★" no matter the real rating. The stars
     * themselves are &#9733; spans inside that div, so count those.
     */
    const starBlock = html.match(/<div class="rating-star">([\s\S]*?)<\/div>/);
    const starCount = starBlock
      ? (starBlock[1].match(/&#9733;|★/g)?.length ?? 0)
      : 0;
    const stars = starCount > 0 ? starCount : undefined;

    /*
     * CodeChef renders this as <strong class='global-rank'>, so a regex
     * expecting a bare <strong> silently dropped the rank entirely.
     */
    const globalRank = matchNum(html, /Global Rank[\s\S]*?<strong[^>]*>\s*(\d+)/i);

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

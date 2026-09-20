import type { PlatformStat } from "@/lib/stats-types";
import { cachePolicy } from "./cache-policy";
import { platformUsernames, socials } from "@/lib/data/profile";

const USER = platformUsernames.geeksforgeeks;
const profileUrl = socials.find((s) => s.key === "geeksforgeeks")!.url;

/**
 * GeeksforGeeks profile scrape (best-effort). GFG renders much of the profile
 * via Next.js data embedded in the page; we try the embedded JSON first, then
 * fall back to text markers. Fails gracefully (PRD §8).
 */
export async function getGfgStats(force = false): Promise<PlatformStat> {
  const base: Omit<PlatformStat, "ok"> = {
    platform: "geeksforgeeks",
    label: "GeeksforGeeks",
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
    if (!res.ok) throw new Error(`GFG ${res.status}`);
    const html = await res.text();

    // GFG embeds profile data as escaped JSON in the HTML, e.g. \"score\":762.
    // Match both escaped (\") and plain (") quote forms.
    const codingScore = matchNum(html, /\\?"score\\?"\s*:\s*(\d+)/);
    const problemsSolved = matchNum(
      html,
      /\\?"total_problems_solved\\?"\s*:\s*(\d+)/
    );
    const instituteRank =
      matchNum(html, /\\?"institute_rank\\?"\s*:\s*"?(\d+)/) ??
      matchNum(html, /Institute Rank[\s\S]{0,80}?(\d+)/i);

    const metrics: PlatformStat["metrics"] = [];
    if (codingScore != null)
      metrics.push({ label: "Coding score", value: codingScore });
    if (problemsSolved != null)
      metrics.push({ label: "Problems solved", value: problemsSolved });
    if (instituteRank != null)
      metrics.push({ label: "Institute rank", value: instituteRank });

    if (metrics.length === 0) throw new Error("Could not parse profile");

    return {
      ...base,
      ok: true,
      headline:
        problemsSolved != null
          ? { label: "Problems solved", value: problemsSolved }
          : undefined,
      metrics,
    };
  } catch (e) {
    return {
      ...base,
      ok: false,
      error: e instanceof Error ? e.message : "GeeksforGeeks unavailable",
    };
  }
}

function matchNum(html: string, re: RegExp): number | null {
  const m = html.match(re);
  return m ? Number(m[1]) : null;
}

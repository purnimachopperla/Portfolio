import type { PlatformStat } from "@/lib/stats-types";
import { cachePolicy, fetchWithTimeout } from "./cache-policy";
import { platformUsernames, socials } from "@/lib/data/profile";

const USER = platformUsernames.hackerrank;
const profileUrl = socials.find((s) => s.key === "hackerrank")?.url ?? "";

/**
 * HackerRank exposes a semi-public REST endpoint for badges on profiles.
 * Best-effort; fails gracefully (PRD §8).
 */
export async function getHackerrankStats(force = false): Promise<PlatformStat> {
  const base: Omit<PlatformStat, "ok"> = {
    platform: "hackerrank",
    label: "HackerRank",
    metrics: [],
    profileUrl,
  };

  try {
    const res = await fetchWithTimeout(
      `https://www.hackerrank.com/rest/hackers/${USER}/badges`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; purnima-portfolio/1.0)",
          Accept: "application/json",
        },
        ...cachePolicy(force, 6 * 3600),
      }
    );
    if (!res.ok) throw new Error(`HackerRank ${res.status}`);
    const json = await res.json();
    const models: Array<{
      badge_name: string;
      stars: number;
      solved: number;
    }> = json?.models ?? [];

    if (models.length === 0) throw new Error("No badge data");

    const totalStars = models.reduce((s, m) => s + (m.stars || 0), 0);
    const totalSolved = models.reduce((s, m) => s + (m.solved || 0), 0);

    // Top domains by stars, for a breakdown chart.
    const breakdown = [...models]
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 5)
      .map((m) => ({ name: m.badge_name, value: m.stars }));

    return {
      ...base,
      ok: true,
      headline: { label: "Badges", value: models.length },
      metrics: [
        { label: "Badges earned", value: models.length },
        { label: "Total stars", value: totalStars },
        { label: "Problems solved", value: totalSolved },
      ],
      breakdown,
    };
  } catch (e) {
    return {
      ...base,
      ok: false,
      error: e instanceof Error ? e.message : "HackerRank unavailable",
    };
  }
}

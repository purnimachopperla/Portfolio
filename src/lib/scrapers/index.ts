import type { StatsResponse } from "@/lib/stats-types";
import { getGithubStats } from "./github";
import { getLeetcodeStats } from "./leetcode";
import { getCodechefStats } from "./codechef";
import { getGfgStats } from "./geeksforgeeks";
import { getHackerrankStats } from "./hackerrank";

// Simple in-process cache so we don't re-fetch on every request within the TTL.
let cache: { data: StatsResponse; expires: number } | null = null;
const TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Aggregate stats from every platform. Each fetcher isolates its own failure,
 * so one platform being down never breaks the whole response (PRD §8).
 */
export async function getAllStats(force = false): Promise<StatsResponse> {
  if (!force && cache && cache.expires > Date.now()) {
    return cache.data;
  }

  // `force` has to reach the scrapers, not just skip the cache above them:
  // each one's own fetch is cached by Next, so without this a refresh
  // re-parses the same stale upstream response and nothing changes.
  const platforms = await Promise.all([
    getGithubStats(force),
    getLeetcodeStats(force),
    getCodechefStats(force),
    getGfgStats(force),
    getHackerrankStats(force),
  ]);

  // Aggregate total problems solved across platforms (best-effort).
  const totalSolved = platforms.reduce((sum, p) => {
    if (!p.ok) return sum;
    const solved = p.metrics.find((m) =>
      m.label.toLowerCase().includes("solved")
    );
    return sum + (typeof solved?.value === "number" ? solved.value : 0);
  }, 0);

  const data: StatsResponse = {
    platforms,
    fetchedAt: new Date().toISOString(),
    totalSolved,
  };

  cache = { data, expires: Date.now() + TTL_MS };
  return data;
}

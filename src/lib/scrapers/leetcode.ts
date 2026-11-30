import type { Heatmap, PlatformStat } from "@/lib/stats-types";
import { cachePolicy, fetchWithTimeout } from "./cache-policy";
import { platformUsernames, socials } from "@/lib/data/profile";

const USER = platformUsernames.leetcode;
const profileUrl = socials.find((s) => s.key === "leetcode")?.url ?? "";

const QUERY = `
query userProblems($username: String!) {
  matchedUser(username: $username) {
    username
    profile { ranking reputation }
    submitStatsGlobal {
      acSubmissionNum { difficulty count }
    }
    userCalendar {
      streak
      totalActiveDays
      submissionCalendar
    }
  }
  userContestRanking(username: $username) {
    rating
    globalRanking
    attendedContestsCount
  }
}`;

/**
 * LeetCode stats via the public GraphQL endpoint used by the site itself.
 * Not an official API — cached aggressively and fails gracefully (PRD §8).
 */
export async function getLeetcodeStats(force = false): Promise<PlatformStat> {
  const base: Omit<PlatformStat, "ok"> = {
    platform: "leetcode",
    label: "LeetCode",
    metrics: [],
    profileUrl,
  };

  try {
    const res = await fetchWithTimeout("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
        "User-Agent": "Mozilla/5.0 (compatible; purnima-portfolio/1.0)",
      },
      body: JSON.stringify({ query: QUERY, variables: { username: USER } }),
      ...cachePolicy(force, 3600),
    });

    if (!res.ok) throw new Error(`LeetCode ${res.status}`);
    const json = await res.json();
    const matched = json?.data?.matchedUser;
    if (!matched) throw new Error("Profile not found");

    const ac: Array<{ difficulty: string; count: number }> =
      matched.submitStatsGlobal?.acSubmissionNum ?? [];
    const byDiff = (d: string) =>
      ac.find((x) => x.difficulty === d)?.count ?? 0;

    const total = byDiff("All");
    const contest = json?.data?.userContestRanking;

    const metrics: PlatformStat["metrics"] = [
      { label: "Problems solved", value: total },
      { label: "Easy", value: byDiff("Easy") },
      { label: "Medium", value: byDiff("Medium") },
      { label: "Hard", value: byDiff("Hard") },
    ];
    if (matched.profile?.ranking) {
      metrics.push({ label: "Global rank", value: matched.profile.ranking });
    }
    if (contest?.rating) {
      metrics.push({ label: "Contest rating", value: Math.round(contest.rating) });
    }

    return {
      ...base,
      ok: true,
      headline: { label: "Problems solved", value: total },
      heatmap: parseCalendar(matched.userCalendar),
      metrics,
      breakdown: [
        { name: "Easy", value: byDiff("Easy") },
        { name: "Medium", value: byDiff("Medium") },
        { name: "Hard", value: byDiff("Hard") },
      ],
    };
  } catch (e) {
    return {
      ...base,
      ok: false,
      error: e instanceof Error ? e.message : "LeetCode unavailable",
    };
  }
}

/**
 * LeetCode ships the calendar as a JSON *string* of `unixSeconds: count`,
 * where the key is midnight UTC for that day. Only active days are present,
 * which is already the shape the heatmap wants.
 *
 * The window is pinned to the trailing 12 months so the grid lines up with
 * GitHub's beside it; without that, a profile with one old submission would
 * render a years-wide strip of empty squares.
 */
function parseCalendar(
  cal:
    | { streak?: number; totalActiveDays?: number; submissionCalendar?: string }
    | null
    | undefined
): Heatmap | undefined {
  if (!cal?.submissionCalendar) return undefined;

  let raw: Record<string, number>;
  try {
    raw = JSON.parse(cal.submissionCalendar);
  } catch {
    return undefined;
  }

  const to = new Date();
  const from = new Date(to);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  from.setUTCDate(from.getUTCDate() + 1);

  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const fromIso = iso(from);
  const toIso = iso(to);

  const days = Object.entries(raw)
    .map(([seconds, count]) => ({
      date: new Date(Number(seconds) * 1000).toISOString().slice(0, 10),
      count: Number(count) || 0,
    }))
    .filter((d) => d.count > 0 && d.date >= fromIso && d.date <= toIso)
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    from: fromIso,
    to: toIso,
    days,
    total: days.reduce((sum, d) => sum + d.count, 0),
    streak: cal.streak,
    activeDays: cal.totalActiveDays ?? days.length,
  };
}

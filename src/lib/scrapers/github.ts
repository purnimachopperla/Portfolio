import type { Heatmap, PlatformStat } from "@/lib/stats-types";
import { cachePolicy, fetchWithTimeout } from "./cache-policy";
import { platformUsernames, socials } from "@/lib/data/profile";

const USER = platformUsernames.github;
const profileUrl = socials.find((s) => s.key === "github")?.url ?? "";

/**
 * GitHub stats via the public REST API (no key required, 60 req/hr/IP).
 * If GITHUB_TOKEN is set, we use it to raise the rate limit.
 */
export async function getGithubStats(force = false): Promise<PlatformStat> {
  const base: Omit<PlatformStat, "ok"> = {
    platform: "github",
    label: "GitHub",
    metrics: [],
    profileUrl,
  };

  try {
    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "purnima-portfolio",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const [userRes, reposRes, heatmap] = await Promise.all([
      fetchWithTimeout(`https://api.github.com/users/${USER}`, {
        headers,
        ...cachePolicy(force, 3600),
      }),
      fetchWithTimeout(
        `https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`,
        { headers, ...cachePolicy(force, 3600) }
      ),
      getGithubHeatmap(force),
    ]);

    if (!userRes.ok) throw new Error(`GitHub user ${userRes.status}`);
    const user = await userRes.json();
    const repos: Array<{
      stargazers_count: number;
      language: string | null;
      fork: boolean;
    }> = reposRes.ok ? await reposRes.json() : [];

    const stars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    // Top languages by repo count.
    const langCount = new Map<string, number>();
    for (const r of repos) {
      if (r.language && !r.fork)
        langCount.set(r.language, (langCount.get(r.language) || 0) + 1);
    }
    const breakdown = [...langCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));

    return {
      ...base,
      ok: true,
      headline: { label: "Public repos", value: user.public_repos ?? 0 },
      metrics: [
        { label: "Public repos", value: user.public_repos ?? 0 },
        // Contributions carry far more signal than a star count that is
        // legitimately zero for a student — and a big bold 0 reads as a
        // negative claim rather than a missing one.
        ...(heatmap?.total !== undefined
          ? [{ label: "Contributions (1y)", value: heatmap.total }]
          : [{ label: "Stars earned", value: stars }]),
        { label: "Followers", value: user.followers ?? 0 },
        // Only surface a streak once it says something. "Longest streak: 1d"
        // is the same weak number as "Stars: 0" wearing a different label.
        ...(heatmap?.streak && heatmap.streak >= 3
          ? [{ label: "Longest streak", value: `${heatmap.streak}d` }]
          : [{ label: "Following", value: user.following ?? 0 }]),
      ],
      breakdown,
      heatmap,
    };
  } catch (e) {
    return {
      ...base,
      ok: false,
      error: e instanceof Error ? e.message : "GitHub unavailable",
    };
  }
}

/**
 * Contribution calendar.
 *
 * GitHub's REST API does not expose contributions at all, and the GraphQL one
 * that does requires an authenticated token — which this site deliberately
 * doesn't need. The profile page's own calendar fragment is public, so we read
 * that instead.
 *
 * It returns one <td data-date data-level> per day plus a <tool-tip for="...">
 * carrying the human-readable count. `data-level` alone would be enough to
 * draw the grid, but the exact count makes the tooltips real, so both are
 * parsed and joined on the cell id.
 *
 * Scraping markup is inherently brittle, so every failure here is swallowed:
 * a missing heatmap must never take the rest of the GitHub card down with it.
 */
async function getGithubHeatmap(force = false): Promise<Heatmap | undefined> {
  try {
    const res = await fetchWithTimeout(
      `https://github.com/users/${USER}/contributions`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; purnima-portfolio/1.0)",
          Accept: "text/html",
        },
        ...cachePolicy(force, 3600),
      }
    );
    if (!res.ok) return undefined;
    const html = await res.text();

    // cell id -> count, read from the screen-reader tooltip text.
    const counts = new Map<string, number>();
    const tooltipRe =
      /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>(?:No|(\d[\d,]*))\s+contributions?\s+on/g;
    for (const m of html.matchAll(tooltipRe)) {
      counts.set(m[1], m[2] ? Number(m[2].replace(/,/g, "")) : 0);
    }

    const cellRe =
      /data-date="(\d{4}-\d{2}-\d{2})"\s+id="([^"]+)"\s+data-level="(\d)"/g;

    const days: { date: string; count: number }[] = [];
    // False as soon as any cell's tooltip could not be read.
    let countsComplete = true;
    let min = "9999-99-99";
    let max = "0000-00-00";
    let total = 0;

    for (const m of html.matchAll(cellRe)) {
      const [, date, id, level] = m;
      if (date < min) min = date;
      if (date > max) max = date;

      /*
       * Only the tooltip carries the real number. `data-level` is a 0-4
       * intensity bucket, so using it as a count silently reports 4 where the
       * truth was 8 and 2 where it was 1 — numbers that look plausible and
       * are wrong, which is worse than none. When the tooltip is missing we
       * keep the day (so the grid still shades correctly from the level) but
       * mark the count as unknown and refuse to claim a total.
       */
      const known = counts.get(id);
      if (known === undefined) {
        countsComplete = false;
        if (Number(level) > 0) days.push({ date, count: Number(level) });
        continue;
      }
      total += known;
      if (known > 0) days.push({ date, count: known });
    }

    if (!days.length && min === "9999-99-99") return undefined;

    return {
      from: min,
      to: max,
      days,
      // Omitted rather than guessed when any count was unreadable.
      total: countsComplete ? total : undefined,
      activeDays: days.length,
      streak: longestStreak(days.map((d) => d.date)),
    };
  } catch {
    return undefined;
  }
}

/** Longest run of consecutive active days in the window. */
function longestStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const sorted = [...dates].sort();
  const DAY = 86_400_000;
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const gap =
      (Date.parse(sorted[i]) - Date.parse(sorted[i - 1])) / DAY;
    run = gap === 1 ? run + 1 : 1;
    if (run > best) best = run;
  }
  return best;
}

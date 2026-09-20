"use client";

import * as React from "react";
import { ExternalLink, AlertCircle, RefreshCw } from "lucide-react";
import { useStats } from "@/lib/use-stats";
import { socials } from "@/lib/data/profile";
import type { PlatformStat } from "@/lib/stats-types";
import { CountUp } from "@/components/bits/count-up";
import { StatsBarChart } from "@/components/stats/bar-chart";
import { ContributionHeatmap } from "@/components/stats/heatmap";
import { ScrollReveal } from "@/components/motion/gsap-reveal";
import { Aurora } from "@/components/bits/aurora";
import { Particles } from "@/components/bits/particles";
import { SpotlightCard } from "@/components/bits/spotlight-card";

const iconFor = (key: string) => socials.find((s) => s.key === key)?.icon;

export function StatsDashboard() {
  const { data, isLoading, isError, refetch, refresh, isFetching } = useStats();

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted/50"
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface/40 px-6 py-16 text-center">
        <AlertCircle className="size-8 text-muted-foreground" />
        <p className="mt-3 font-medium">Couldn&apos;t load stats right now</p>
        <p className="mt-1 text-sm text-muted-foreground">
          The stats services may be temporarily unavailable.
        </p>
        <button
          onClick={() => refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-md border border-border-strong px-4 py-2 text-sm font-medium hover:bg-surface-muted"
        >
          <RefreshCw className="size-4" /> Retry
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Aggregate hero number */}
      <ScrollReveal>
        <div className="grain relative isolate mb-10 flex flex-col items-start gap-1 overflow-hidden rounded-3xl border border-border bg-paper p-8 md:p-10">
          <Aurora className="opacity-40 dark:opacity-55" amplitude={1.2} blend={0.6} speed={0.5} />
          <Particles count={180} size={2.6} />
          <p className="section-index relative z-10 text-accent">
            Across all platforms
          </p>
          <p className="relative z-10 font-display text-6xl font-medium tabular-nums md:text-8xl">
            <CountUp value={data.totalSolved} suffix="+" />
          </p>
          <p className="relative z-10 text-muted-foreground">
            coding problems solved and counting
          </p>
        </div>
      </ScrollReveal>

      {/*
        Headline numbers pulled to the top. Previously a visitor had to read
        five cards to find the three figures that actually matter, and on a
        phone those cards are a long scroll. Two columns on mobile, four from
        sm up.
      */}
      <ScrollReveal className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4" stagger={0.06}>
        {buildKpis(data).map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className="mt-1 font-display text-2xl font-medium tabular-nums md:text-3xl">
              {typeof k.value === "number" ? <CountUp value={k.value} /> : k.value}
            </p>
            {k.hint && (
              <p className="mt-0.5 truncate font-mono text-[0.65rem] uppercase tracking-wider text-faint">
                {k.hint}
              </p>
            )}
          </div>
        ))}
      </ScrollReveal>

      {/* Activity — full width, because a year of days needs ~740px and half
          a card hides most of it behind a scrollbar. */}
      {data.platforms.some((p) => p.heatmap?.days.length) && (
        <ScrollReveal className="mb-10 grid gap-6" stagger={0.1}>
          {data.platforms
            .filter((p) => p.heatmap && p.heatmap.days.length > 0)
            .map((p) => (
              <div
                key={p.platform}
                /*
                  `min-w-0` is load-bearing. A grid item defaults to
                  min-width:auto, meaning it refuses to shrink below its
                  content — so the ~740px heatmap table stretched this card
                  past the viewport and the whole page gained a horizontal
                  scrollbar on mobile. With min-w-0 the card takes the column
                  width and the table scrolls inside it, as intended.
                */
                className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-6"
              >
                <div className="mb-4 flex items-center gap-3">
                  <PlatformIcon platform={p.platform} />
                  <h3 className="text-sm font-semibold">
                    {p.label} activity
                  </h3>
                </div>
                <ContributionHeatmap
                  data={p.heatmap!}
                  label={
                    p.platform === "github" ? "contributions" : "submissions"
                  }
                />
              </div>
            ))}
        </ScrollReveal>
      )}

      <ScrollReveal className="grid gap-6 md:grid-cols-2" stagger={0.1}>
        {data.platforms.map((p) => (
          <PlatformCard key={p.platform} stat={p} />
        ))}
      </ScrollReveal>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Last updated: <RelativeTime iso={data.fetchedAt} />
          {/* `refreshed === false` means the refresh was rate limited, so the
              numbers on screen are the previous ones. Saying so beats letting
              the button imply a refetch that didn't happen. */}
          {data.refreshed === false && (
            <span className="ml-2 text-faint">
              (rate limited — showing cached data)
            </span>
          )}
        </span>
        <button
          onClick={() => refresh()}
          disabled={isFetching}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 transition-colors hover:bg-surface-muted hover:text-accent disabled:opacity-50"
        >
          <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
          {isFetching ? "Refreshing…" : "Refresh"}
        </button>
      </div>
    </>
  );
}

function PlatformIcon({ platform }: { platform: string }) {
  const Icon = iconFor(platform);
  if (!Icon) return null;
  return (
    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-surface-muted text-foreground">
      <Icon className="size-4" />
    </span>
  );
}

function PlatformCard({ stat }: { stat: PlatformStat }) {
  const Icon = iconFor(stat.platform);

  return (
    <SpotlightCard className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {Icon && (
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-surface-muted text-foreground">
              <Icon className="size-5" />
            </span>
          )}
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold sm:text-lg">
              {stat.label}
            </h3>
            {stat.ok && stat.headline && (
              <p className="truncate text-xs text-muted-foreground">
                {stat.headline.label}
              </p>
            )}
          </div>
        </div>
        <a
          href={stat.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${stat.label} profile`}
          className="grid size-11 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-accent"
        >
          <ExternalLink className="size-4" />
        </a>
      </div>

      {!stat.ok ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-xl bg-surface-muted/50 py-8 text-center">
          <AlertCircle className="size-6 text-faint" />
          <p className="mt-2 text-sm text-muted-foreground">
            Stats temporarily unavailable
          </p>
        </div>
      ) : (
        <>
          {/* Metric tiles */}
          <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
            {stat.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-border bg-background p-3"
              >
                <dt className="truncate text-[0.7rem] text-muted-foreground sm:text-xs">
                  {m.label}
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums sm:text-xl">
                  {typeof m.value === "number" ? (
                    <CountUp value={m.value} />
                  ) : (
                    m.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          {/* Breakdown chart, when present */}
          {stat.breakdown && stat.breakdown.length > 0 && (
            <div className="mt-5 border-t border-border pt-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {stat.platform === "leetcode"
                  ? "By difficulty"
                  : stat.platform === "github"
                    ? "Top languages"
                    : "Breakdown"}
              </p>
              <StatsBarChart data={stat.breakdown} />
            </div>
          )}
        </>
      )}
    </SpotlightCard>
  );
}

/**
 * "4 minutes ago" rather than a wall-clock timestamp — the useful question is
 * how stale the numbers are, not what o'clock they were fetched.
 *
 * Rendered after mount only: the server and the browser are in different time
 * zones and, by definition, at different moments, so formatting a time during
 * SSR guarantees a hydration mismatch.
 */
function RelativeTime({ iso }: { iso: string }) {
  const [label, setLabel] = React.useState<string | null>(null);

  React.useEffect(() => {
    const format = () => {
      const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
      if (seconds < 60) return "just now";
      const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
      if (seconds < 3600) return rtf.format(-Math.round(seconds / 60), "minute");
      if (seconds < 86400) return rtf.format(-Math.round(seconds / 3600), "hour");
      return rtf.format(-Math.round(seconds / 86400), "day");
    };

    setLabel(format());
    const id = window.setInterval(() => setLabel(format()), 30_000);
    return () => window.clearInterval(id);
  }, [iso]);

  return (
    <time dateTime={iso} title={new Date(iso).toLocaleString()}>
      {label ?? "—"}
    </time>
  );
}

/**
 * The four numbers worth leading with, assembled defensively: a platform that
 * failed simply contributes nothing rather than rendering a dash, and a metric
 * that a scraper could not find is skipped instead of shown as zero. Padded to
 * four so the grid never has a hole in it.
 */
function buildKpis(data: { platforms: PlatformStat[]; totalSolved: number }) {
  const metric = (platform: string, needle: string) => {
    const p = data.platforms.find((x) => x.platform === platform);
    if (!p?.ok) return undefined;
    return p.metrics.find((m) =>
      m.label.toLowerCase().includes(needle.toLowerCase())
    )?.value;
  };

  const kpis: { label: string; value: number | string; hint?: string }[] = [
    { label: "Problems solved", value: data.totalSolved, hint: "all platforms" },
  ];

  const lcRating = metric("leetcode", "contest rating");
  if (lcRating !== undefined) {
    kpis.push({ label: "LeetCode rating", value: lcRating, hint: "contest" });
  }

  const ccRating = metric("codechef", "current rating");
  const ccStars = metric("codechef", "stars");
  if (ccRating !== undefined) {
    kpis.push({
      label: "CodeChef rating",
      value: ccRating,
      hint: ccStars ? String(ccStars) : undefined,
    });
  }

  const contributions = metric("github", "contributions");
  if (contributions !== undefined) {
    kpis.push({ label: "Contributions", value: contributions, hint: "past year" });
  }

  const repos = metric("github", "repos");
  if (kpis.length < 4 && repos !== undefined) {
    kpis.push({ label: "Public repos", value: repos, hint: "github" });
  }

  return kpis.slice(0, 4);
}

"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useStats } from "@/lib/use-stats";
import { CountUp } from "@/components/bits/count-up";

/** Compact snapshot of live stats for the home page (PRD §6.1). */
export function StatsStrip() {
  const { data, isLoading, isError } = useStats();

  const tiles = buildTiles(data);

  return (
    <div className="rounded-3xl border border-border bg-surface/60 p-6 backdrop-blur md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="section-index text-accent">Live snapshot</p>
          <h2 className="mt-2 font-display text-2xl font-medium">
            Coding at a glance
          </h2>
        </div>
        <Link
          href="/stats"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-accent"
        >
          Full dashboard
          <ArrowUpRight className="size-4" />
        </Link>
      </div>

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map((t) => (
          <div
            key={t.label}
            className="rounded-xl border border-border bg-background p-4"
          >
            <dt className="text-sm text-muted-foreground">{t.label}</dt>
            <dd className="mt-2 text-3xl font-bold tabular-nums">
              {isLoading ? (
                <span className="inline-block h-8 w-16 rounded-sm bg-surface-muted align-middle" />
              ) : isError || t.value == null ? (
                <span className="text-faint">—</span>
              ) : (
                <CountUp value={t.value} suffix={t.suffix} />
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-muted-foreground">
        Platform totals can include the same problem more than once.
      </p>
    </div>
  );
}

function buildTiles(data?: ReturnType<typeof useStats>["data"]) {
  const get = (platform: string, label: string) => {
    const p = data?.platforms.find((x) => x.platform === platform);
    if (!p?.ok) return null;
    const m = p.metrics.find((mm) =>
      mm.label.toLowerCase().includes(label.toLowerCase())
    );
    return typeof m?.value === "number" ? m.value : null;
  };

  return [
    { label: "Reported solves", value: data?.totalSolved ?? null, suffix: "+" },
    { label: "GitHub repos", value: get("github", "repos"), suffix: "" },
    {
      label: "LeetCode solved",
      value: get("leetcode", "solved"),
      suffix: "",
    },
    { label: "GitHub stars", value: get("github", "stars"), suffix: "" },
  ] as { label: string; value: number | null; suffix: string }[];
}

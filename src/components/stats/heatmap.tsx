"use client";

import * as React from "react";
import type { Heatmap } from "@/lib/stats-types";
import { cn } from "@/lib/utils";

const DAY_MS = 86_400_000;
const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Parse an ISO yyyy-mm-dd as UTC midnight, never local. */
function utc(iso: string): number {
  return Date.parse(`${iso}T00:00:00Z`);
}

function isoOf(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Intensity buckets.
 *
 * Fixed thresholds would make a 3-contribution day look identical to a
 * 300-contribution one across two very different profiles. Instead the scale
 * is derived from this dataset's own distribution — the quartiles of the
 * non-zero counts — so the grid reads correctly whether the busiest day is 2
 * or 200. The max is excluded from the quartile maths so a single outlier
 * day can't flatten every other day into level 1.
 */
function buildScale(counts: number[]): (count: number) => 0 | 1 | 2 | 3 | 4 {
  const sorted = counts.filter((c) => c > 0).sort((a, b) => a - b);
  if (!sorted.length) return () => 0;

  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
  const t1 = at(0.25);
  const t2 = at(0.5);
  const t3 = at(0.75);

  return (count: number) => {
    if (count <= 0) return 0;
    if (count <= t1) return 1;
    if (count <= t2) return 2;
    if (count <= t3) return 3;
    return 4;
  };
}

const LEVEL_CLASS: Record<number, string> = {
  0: "bg-surface-muted",
  1: "bg-accent/25",
  2: "bg-accent/45",
  3: "bg-accent/70",
  4: "bg-accent",
};

/**
 * Contribution heatmap — a year of daily activity as a week-per-column grid.
 *
 * Rendered as a real `<table>` with a row per weekday, which is what the grid
 * actually is. That gives screen readers a navigable structure and row/column
 * headers for free, instead of 365 anonymous divs. Each cell carries a
 * `title`, so hovering any square names the date and the count.
 */
export function ContributionHeatmap({
  data,
  label,
  className,
}: {
  data: Heatmap;
  /** e.g. "contributions" or "submissions" — used in the summary line */
  label: string;
  className?: string;
}) {
  const { weeks, scale, counts } = React.useMemo(() => {
    const byDate = new Map(data.days.map((d) => [d.date, d.count]));
    const scale = buildScale(data.days.map((d) => d.count));

    // Start the grid on the Sunday on or before `from`, so every column is a
    // full week and the weekday rows line up.
    const start = utc(data.from);
    const startOfWeek = start - new Date(start).getUTCDay() * DAY_MS;
    const end = utc(data.to);

    const weeks: Array<Array<{ date: string; count: number } | null>> = [];
    for (let ms = startOfWeek; ms <= end; ms += 7 * DAY_MS) {
      const week: Array<{ date: string; count: number } | null> = [];
      for (let d = 0; d < 7; d++) {
        const cur = ms + d * DAY_MS;
        if (cur < start || cur > end) {
          week.push(null); // outside the window — render an empty gap
        } else {
          const date = isoOf(cur);
          week.push({ date, count: byDate.get(date) ?? 0 });
        }
      }
      weeks.push(week);
    }

    return { weeks, scale, counts: byDate };
  }, [data]);

  // Month label above the first column of each new month.
  const monthLabels = React.useMemo(
    () =>
      weeks.map((week, i) => {
        const first = week.find(Boolean);
        if (!first) return null;
        const month = new Date(utc(first.date)).getUTCMonth();
        const prev = weeks[i - 1]?.find(Boolean);
        const prevMonth = prev ? new Date(utc(prev.date)).getUTCMonth() : -1;
        return month !== prevMonth ? MONTHS[month] : null;
      }),
    [weeks]
  );

  const totalLabel = data.total ?? counts.size;

  return (
    <div className={cn("w-full", className)}>
      {/* The grid is wide; let it scroll horizontally on narrow screens rather
          than shrinking squares below a tappable/legible size. */}
      {/*
        A year is ~53 columns, which cannot fit a phone. It scrolls, and the
        right edge fades so that's discoverable rather than something you find
        by accident. `data-lenis-prevent` keeps the page's smooth-scroll from
        swallowing the horizontal gesture.
      */}
      <div
        className="relative -mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border-strong"
        style={{
          maskImage:
            "linear-gradient(90deg, #000 0, #000 calc(100% - 28px), transparent 100%)",
        }}
        data-lenis-prevent
      >
        <table className="border-separate border-spacing-[2px] sm:border-spacing-[3px]">
          <caption className="sr-only">
            {`${totalLabel} ${label} between ${data.from} and ${data.to}`}
          </caption>
          <thead>
            <tr>
              <td className="w-7" />
              {monthLabels.map((m, i) => (
                <th
                  key={i}
                  scope="col"
                  className="h-4 p-0 text-left align-bottom font-mono text-[0.6rem] font-normal text-muted-foreground"
                >
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[0, 1, 2, 3, 4, 5, 6].map((weekday) => (
              <tr key={weekday}>
                <th
                  scope="row"
                  className="pr-1 text-right align-middle font-mono text-[0.6rem] font-normal text-muted-foreground"
                >
                  {WEEKDAY_LABELS[weekday]}
                </th>
                {weeks.map((week, i) => {
                  const cell = week[weekday];
                  if (!cell) {
                    return <td key={i} className="size-[9px] p-0 sm:size-[11px]" />;
                  }
                  const level = scale(cell.count);
                  return (
                    <td key={i} className="p-0">
                      <span
                        className={cn(
                          "block size-[9px] rounded-[2px] ring-1 ring-inset ring-border/50 sm:size-[11px]",
                          LEVEL_CLASS[level]
                        )}
                        title={`${cell.count || "No"} ${
                          cell.count === 1 ? label.replace(/s$/, "") : label
                        } on ${new Date(utc(cell.date)).toLocaleDateString(undefined, {
                          dateStyle: "medium",
                        })}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          <span className="font-medium text-foreground">{totalLabel}</span>{" "}
          {label} in the last year
          {/* A "1-day streak" is not a streak; below 3 it reads as a weak
              claim rather than an achievement, so it simply isn't shown. */}
          {data.streak && data.streak >= 3 ? (
            <>
              {" · "}
              <span className="font-medium text-foreground">{data.streak}</span>
              -day streak
            </>
          ) : null}
          {data.activeDays ? (
            <>
              {" · "}
              <span className="font-medium text-foreground">
                {data.activeDays}
              </span>{" "}
              active days
            </>
          ) : null}
        </span>

        <span className="flex items-center gap-1">
          Less
          {[0, 1, 2, 3, 4].map((l) => (
            <span
              key={l}
              aria-hidden
              className={cn(
                "size-[10px] rounded-[2px] ring-1 ring-inset ring-border/50",
                LEVEL_CLASS[l]
              )}
            />
          ))}
          More
        </span>
      </div>
    </div>
  );
}

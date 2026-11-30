/** Shared types for the live coding-stats feature (PRD §6.4). */

export type PlatformKey =
  | "github"
  | "leetcode"
  | "codechef"
  | "geeksforgeeks"
  | "hackerrank";

export type StatMetric = { label: string; value: number | string };

/**
 * Daily activity for a contribution heatmap.
 *
 * Only days with activity are transmitted. A full year is 365 entries per
 * platform and most of them are zero — sending the range plus the non-zero
 * days and letting the client fill the gaps cuts the payload by roughly 90%
 * on a typical profile.
 */
export type Heatmap = {
  /** inclusive ISO yyyy-mm-dd bounds of the grid to render */
  from: string;
  to: string;
  /** days with at least one contribution */
  days: { date: string; count: number }[];
  /** total across the window, when the source reports one */
  total?: number;
  /** longest or current streak in days, when the source reports one */
  streak?: number;
  activeDays?: number;
};

export type PlatformStat = {
  platform: PlatformKey;
  label: string;
  /** primary headline number for cards/snapshot */
  headline?: StatMetric;
  metrics: StatMetric[];
  /** e.g. LeetCode easy/med/hard breakdown for charts */
  breakdown?: { name: string; value: number }[];
  /** daily activity grid, when the platform exposes one */
  heatmap?: Heatmap;
  profileUrl: string;
  ok: boolean;
  /** present when ok === false */
  error?: string;
};

export type StatsResponse = {
  platforms: PlatformStat[];
  /** ISO timestamp of when data was assembled */
  fetchedAt: string;
  /** aggregate: total problems solved across platforms (best-effort) */
  /** null when every upstream profile source failed for this snapshot */
  totalSolved: number | null;
};

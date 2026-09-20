"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { StatsResponse } from "@/lib/stats-types";

type StatsPayload = StatsResponse & {
  /** Present only on an explicit refresh: false means rate-limited. */
  refreshed?: boolean;
};

async function fetchStats(force: boolean): Promise<StatsPayload> {
  const res = await fetch(force ? "/api/stats?refresh=1" : "/api/stats", {
    // Without this the browser's own HTTP cache can satisfy the request and
    // the refresh never reaches the server at all.
    cache: force ? "no-store" : "default",
  });
  if (!res.ok) throw new Error("Failed to load stats");
  return res.json();
}

/**
 * Shared stats hook, so the home strip and the stats page read one cache.
 *
 * `refetch()` alone is not enough for a Refresh button: it re-runs the query,
 * but the server would answer from its TTL cache and hand back identical
 * numbers. `refresh()` sets a one-shot flag that makes the next request ask
 * the server to actually go out and re-scrape.
 */
export function useStats() {
  const forceNext = React.useRef(false);

  const query = useQuery({
    queryKey: ["stats"],
    queryFn: () => {
      const force = forceNext.current;
      forceNext.current = false;
      return fetchStats(force);
    },
    // Moving between Home and /stats shouldn't re-hit five scrapers.
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const { refetch } = query;
  const refresh = React.useCallback(() => {
    forceNext.current = true;
    return refetch();
  }, [refetch]);

  return { ...query, refresh };
}

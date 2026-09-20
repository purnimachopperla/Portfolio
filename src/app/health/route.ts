import { NextResponse } from "next/server";

/**
 * Liveness endpoint for uptime monitoring.
 *
 * Render's free tier suspends a web service after ~15 minutes without
 * traffic, and the cold start that follows costs a visitor 30–60 seconds of
 * blank screen. A monitor (UptimeRobot et al.) pinging this every 5 minutes
 * keeps the instance warm.
 *
 * Deliberately shallow: it answers "is this process serving requests?" and
 * nothing else. It must not touch Brevo, NVIDIA or the five stat scrapers —
 * a health check that calls third-party APIs every 5 minutes would burn the
 * free-tier email quota, invite rate limiting from LeetCode and CodeChef, and
 * report the site as *down* whenever someone else's service had a bad minute.
 *
 * `force-dynamic` + `no-store` because a health check answered from a cache
 * is not a health check.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const STARTED_AT = Date.now();

function payload() {
  return {
    status: "ok" as const,
    uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
    timestamp: new Date().toISOString(),
  };
}

const HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
} as const;

export async function GET() {
  return NextResponse.json(payload(), { status: 200, headers: HEADERS });
}

/**
 * Monitors often prefer HEAD — it is the cheapest possible ping. Without an
 * explicit handler Next answers 405, which the monitor reports as an outage.
 */
export async function HEAD() {
  return new Response(null, { status: 200, headers: HEADERS });
}

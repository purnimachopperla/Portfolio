/**
 * Minimal in-memory rate limiter (per IP, fixed window).
 *
 * Good enough for a single-instance deploy. On multi-instance or serverless
 * hosts each instance keeps its own counters, so the effective limit is
 * `limit × instances` — back this with Upstash Redis (or similar) if that
 * matters. Fails open if something unexpected happens, so a limiter bug can
 * never lock real visitors out.
 */

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/**
 * Hard ceiling on tracked keys. Without this, a flood of spoofed or rotating
 * client IPs grows the map until the process runs out of memory — the limiter
 * itself becomes the denial-of-service vector it exists to prevent.
 */
const MAX_BUCKETS = 10_000;

/** Drop every window that has already expired. */
function sweep(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): { ok: boolean; remaining: number; retryAfterMs: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      sweep(now);
      // Still full after sweeping means live traffic genuinely exceeds the
      // ceiling. Drop the oldest entry rather than refusing a real visitor.
      if (buckets.size >= MAX_BUCKETS) {
        const oldest = buckets.keys().next().value;
        if (oldest !== undefined) buckets.delete(oldest);
      }
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterMs: 0 };
  }

  if (bucket.count >= limit) {
    return { ok: false, remaining: 0, retryAfterMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { ok: true, remaining: limit - bucket.count, retryAfterMs: 0 };
}

/**
 * Best-effort client IP from proxy headers.
 *
 * `x-forwarded-for` is a list the caller can seed: a client may send its own
 * header, and the proxy appends to it rather than replacing it. Trusting the
 * *first* entry therefore lets anyone forge a fresh identity per request and
 * walk straight past the rate limit. The entry appended by the proxy closest
 * to us is the last one, so that is the one to trust — and `x-real-ip`, which
 * proxies set rather than forward, is better still.
 *
 * If this ever runs behind more than one proxy layer, count the trusted hops
 * from the end instead of taking a single element.
 */
export function getClientIp(req: Request): string {
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }

  return "unknown";
}

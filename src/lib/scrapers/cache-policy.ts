/**
 * Caching policy for an outbound scraper request.
 *
 * This is the piece that made the dashboard's Refresh button lie. Bypassing
 * the in-process TTL cache in `getAllStats` was not enough: every scraper's
 * own `fetch` carried `next: { revalidate: N }`, so Next's Data Cache handed
 * back the *same upstream response* it had stored minutes earlier. A refresh
 * re-ran all five scrapers and they each re-parsed stale HTML, so a
 * submission made seconds ago could not possibly appear.
 *
 * With `force`, the request opts out of that cache entirely and actually goes
 * to the network.
 */
export function cachePolicy(force: boolean, seconds: number): RequestInit {
  return force
    ? { cache: "no-store" }
    : { next: { revalidate: seconds } };
}


/** Bound third-party response latency; AbortSignal stays active while the body streams. */
export function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 8_000
): Promise<Response> {
  return fetch(input, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

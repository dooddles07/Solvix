const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const MAX_TRACKED_KEYS = 5000;

const hits = new Map<string, number[]>();

/**
 * In-memory sliding-window limiter. No external store — this repo has no
 * database, and the state resetting on a serverless cold start or not
 * coordinating across instances is an accepted trade-off for a demo-scale
 * cost/abuse guardrail, not a security boundary.
 */
export function checkRateLimit(key: string, now = Date.now()): boolean {
  const windowStart = now - WINDOW_MS;

  if (hits.size > MAX_TRACKED_KEYS) sweep(windowStart);

  const timestamps = (hits.get(key) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= MAX_REQUESTS) {
    hits.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  hits.set(key, timestamps);
  return true;
}

/**
 * Drops any key whose every recorded hit has aged out of the window. Without
 * this, rotating through many spoofed keys (see clientKey) would grow `hits`
 * without bound, since a key's array is otherwise only trimmed when that same
 * key is looked up again.
 */
function sweep(windowStart: number) {
  for (const [key, timestamps] of hits) {
    if (!timestamps.some((t) => t > windowStart)) hits.delete(key);
  }
}

export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    // x-forwarded-for is a comma-separated hop chain where each proxy
    // *appends* the address it saw the request come from. The right-most
    // entry is what our own edge proxy observed directly; entries to its
    // left are client-supplied request headers and trivially spoofable.
    const hops = forwarded
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean);
    if (hops.length > 0) return hops[hops.length - 1];
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Test-only: clears all rate-limit state between test cases. */
export function _resetRateLimitState() {
  hits.clear();
}

/** Test-only: number of keys currently tracked, to assert the sweep runs. */
export function _trackedKeyCount() {
  return hits.size;
}

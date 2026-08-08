const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;

const hits = new Map<string, number[]>();

/**
 * In-memory sliding-window limiter. No external store — this repo has no
 * database, and the state resetting on a serverless cold start or not
 * coordinating across instances is an accepted trade-off for a demo-scale
 * cost/abuse guardrail, not a security boundary.
 */
export function checkRateLimit(key: string, now = Date.now()): boolean {
  const windowStart = now - WINDOW_MS;
  const timestamps = (hits.get(key) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= MAX_REQUESTS) {
    hits.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  hits.set(key, timestamps);
  return true;
}

export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Test-only: clears all rate-limit state between test cases. */
export function _resetRateLimitState() {
  hits.clear();
}

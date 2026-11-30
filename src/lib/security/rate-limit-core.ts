/**
 * Fixed-window, in-memory rate limiter.
 *
 * Limitation: state lives in the memory of a single server instance. On Vercel
 * (multiple serverless instances) each instance keeps its own counters, so the
 * effective limit is per instance. Swap the store for Redis/Upstash when
 * horizontal scale matters. It still stops naive brute force against one instance.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

export interface RateLimitOptions {
  /** Logical name of the protected action, e.g. "login". */
  name: string;
  /** Max requests allowed per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function sweep(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function checkRateLimit(key: string, opts: RateLimitOptions, now: number = Date.now()): RateLimitResult {
  sweep(now);
  const bucketKey = `${opts.name}:${key}`;
  const existing = buckets.get(bucketKey);

  if (!existing || existing.resetAt <= now) {
    buckets.set(bucketKey, { count: 1, resetAt: now + opts.windowMs });
    return { allowed: true, remaining: opts.limit - 1, retryAfterSeconds: 0 };
  }

  existing.count += 1;
  const allowed = existing.count <= opts.limit;
  return {
    allowed,
    remaining: Math.max(0, opts.limit - existing.count),
    retryAfterSeconds: allowed ? 0 : Math.ceil((existing.resetAt - now) / 1000)
  };
}

/** Test helper. */
export function __resetRateLimits() {
  buckets.clear();
}

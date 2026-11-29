import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, type RateLimitOptions } from "./rate-limit-core";

export { checkRateLimit, type RateLimitOptions, type RateLimitResult } from "./rate-limit-core";

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Returns a 429 response when the caller is over the limit, otherwise null.
 * `extraKey` lets callers additionally limit per account (e.g. email).
 */
export function enforceRateLimit(
  req: NextRequest,
  opts: RateLimitOptions,
  extraKey?: string
): NextResponse | null {
  const keys = [getClientIp(req)];
  if (extraKey) keys.push(`acct:${extraKey.toLowerCase()}`);

  for (const key of keys) {
    const result = checkRateLimit(key, opts);
    if (!result.allowed) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait a moment and try again." },
        { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds) } }
      );
    }
  }
  return null;
}

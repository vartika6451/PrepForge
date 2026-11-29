const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * CSRF defence-in-depth for cookie-authenticated API routes. The session cookie
 * is SameSite=Lax, which already blocks most cross-site writes; this additionally
 * rejects state-changing requests whose Origin header names a different host.
 * Requests without an Origin header (same-origin fetches from older browsers,
 * server-to-server calls) are allowed because Lax cookies still protect them.
 */
export function isCrossOriginWrite(method: string, origin: string | null, host: string | null): boolean {
  if (SAFE_METHODS.has(method.toUpperCase())) return false;
  if (!origin) return false;
  if (!host) return true;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

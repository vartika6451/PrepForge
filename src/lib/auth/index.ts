import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { SESSION_COOKIE_NAME, createSessionToken, verifySessionToken } from "./session-token";
import { query } from "@/lib/db";

const BCRYPT_COST = 12;

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  onboardingCompleted: boolean;
}

// 1. Password utilities
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

let dummyHashPromise: Promise<string> | null = null;
/**
 * A real bcrypt hash of random data, computed once per instance. Login compares
 * against it when the account is missing so response timing does not reveal
 * whether an email is registered.
 */
export function getDummyPasswordHash(): Promise<string> {
  if (!dummyHashPromise) {
    const random = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");
    dummyHashPromise = bcrypt.hash(random, BCRYPT_COST);
  }
  return dummyHashPromise;
}

// 2. JWT session tokens live in ./session-token (shared with proxy.ts).
export { createSessionToken, verifySessionToken };

// 3. Cookie management
export async function setSessionCookie(token: string, rememberMe: boolean = false) {
  const cookieStore = await cookies();
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60;
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Invalidates every existing session for a user (used after password change/reset).
 * Returns the new token version so the caller can issue a fresh cookie if needed.
 */
export async function revokeAllSessions(userId: string): Promise<number> {
  const res = await query<{ token_version: number }>(
    `UPDATE users SET token_version = token_version + 1, updated_at = NOW()
     WHERE id = $1 RETURNING token_version`,
    [userId]
  );
  return res.rows[0]?.token_version ?? 0;
}

function isNextInternalError(err: unknown): boolean {
  const digest = (err as { digest?: unknown })?.digest;
  return (
    typeof digest === "string" &&
    (digest.startsWith("NEXT_") || digest === "HANGING_PROMISE_REJECTION" || digest === "DYNAMIC_SERVER_USAGE")
  );
}

// 4. Retrieve current authenticated user from session & database
export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifySessionToken(token);
    if (!payload) return null;

    const result = await query(
      `SELECT u.id, u.name, u.email, u.avatar_url, u.token_version,
              COALESCE(p.onboarding_completed, FALSE) as onboarding_completed
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [payload.id]
    );

    if (result.rowCount === 0) return null;

    const row = result.rows[0];
    // Token was issued before the last password change/reset: treat as logged out.
    if ((row.token_version ?? 0) !== payload.tokenVersion) return null;

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      avatarUrl: row.avatar_url,
      onboardingCompleted: row.onboarding_completed
    };
  } catch (err: unknown) {
    if (isNextInternalError(err)) throw err;
    // Fail closed (unauthenticated) but keep the failure visible in server logs.
    console.error("[auth] getCurrentUser failed:", err instanceof Error ? err.message : "unknown error");
    return null;
  }
}

export { SESSION_COOKIE_NAME };

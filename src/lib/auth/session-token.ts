import { SignJWT, jwtVerify } from "jose";

/**
 * JWT helpers with no database or next/headers dependency, so they can run in
 * proxy.ts as well as in route handlers.
 */
export const SESSION_COOKIE_NAME = "prepforge_session";
const JWT_ISSUER = "prepforge";
const JWT_AUDIENCE = "prepforge-web";

export interface SessionPayload {
  id: string;
  tokenVersion: number;
}

/**
 * Reads AUTH_SECRET lazily so a missing secret fails the request that needs it
 * instead of silently falling back to a value that is public in source control.
 */
export function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET is missing or shorter than 32 characters. Generate one with `openssl rand -base64 48`."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(
  user: { id: string; tokenVersion?: number },
  rememberMe: boolean = false
): Promise<string> {
  const expiresIn = rememberMe ? "30d" : "7d";
  return new SignJWT({ ver: user.tokenVersion ?? 0 })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getJwtSecret());
}

/** Verifies signature, algorithm, issuer, audience and expiry. Returns null if any check fails. */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    });
    if (!payload.sub) return null;
    return {
      id: payload.sub,
      tokenVersion: typeof payload.ver === "number" ? payload.ver : 0
    };
  } catch {
    return null;
  }
}

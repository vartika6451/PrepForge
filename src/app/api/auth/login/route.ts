import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { verifyPassword, createSessionToken, setSessionCookie, getDummyPasswordHash } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/security/rate-limit";

const loginSchema = z.object({
  email: z.string().email("Please provide a valid email address").max(254).toLowerCase().trim(),
  password: z.string().min(1, "Password is required").max(256),
  rememberMe: z.boolean().optional().default(false)
});

const INVALID_CREDENTIALS = "Invalid email or password. Please check your credentials.";

export async function POST(req: NextRequest) {
  try {
    const ipLimited = enforceRateLimit(req, { name: "login", limit: 20, windowMs: 15 * 60 * 1000 });
    if (ipLimited) return ipLimited;

    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const { email, password, rememberMe } = parsed.data;

    const accountLimited = enforceRateLimit(
      req,
      { name: "login-account", limit: 8, windowMs: 15 * 60 * 1000 },
      email
    );
    if (accountLimited) return accountLimited;

    const result = await query(
      `SELECT u.id, u.name, u.email, u.password_hash, u.avatar_url, u.token_version,
              COALESCE(p.onboarding_completed, FALSE) as onboarding_completed
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.email = $1`,
      [email]
    );

    const user = result.rows[0];
    const isValid = await verifyPassword(password, user?.password_hash || (await getDummyPasswordHash()));

    // Same response for unknown email, OAuth-only account and wrong password.
    if (!user || !user.password_hash || !isValid) {
      return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 401 });
    }

    const token = await createSessionToken({ id: user.id, tokenVersion: user.token_version }, rememberMe);
    await setSessionCookie(token, rememberMe);

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatar_url,
        onboardingCompleted: user.onboarding_completed
      }
    });
  } catch (error: unknown) {
    console.error("Login Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "An unexpected error occurred during login. Please try again." },
      { status: 500 }
    );
  }
}

import { after, NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { query } from "@/lib/db";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { hashResetToken } from "@/lib/security/tokens";
import { sendEmail } from "@/lib/email";
import { buildPasswordResetEmail } from "@/lib/email/templates";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address").max(254).toLowerCase().trim()
});

// Identical for known and unknown emails so the endpoint cannot be used to
// discover which addresses are registered.
const GENERIC_RESPONSE = {
  message: "If an account exists with this email, a password reset link has been sent."
};

export async function POST(req: NextRequest) {
  try {
    const limited = enforceRateLimit(req, { name: "forgot-password", limit: 5, windowMs: 15 * 60 * 1000 });
    if (limited) return limited;

    const body = await req.json().catch(() => null);
    const parsed = forgotSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const { email } = parsed.data;

    const accountLimited = enforceRateLimit(
      req,
      { name: "forgot-password-account", limit: 3, windowMs: 60 * 60 * 1000 },
      email
    );
    if (accountLimited) return accountLimited;

    const token = crypto.randomBytes(32).toString("hex");

    // Only the SHA-256 digest is stored; a database leak does not expose usable tokens.
    // The UPDATE affects 0 rows for unknown emails, keeping both paths the same shape.
    const updated = await query(
      `UPDATE users
       SET reset_token = $1, reset_token_expires = NOW() + INTERVAL '1 hour'
       WHERE email = $2 AND password_hash IS NOT NULL
       RETURNING name`,
      [hashResetToken(token), email]
    );

    if (updated.rowCount && updated.rowCount > 0) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${token}`;

      // Delivery failures are logged inside sendEmail and never change the response.
      // The reset link is printed only in development, never in production logs.
      const mail = buildPasswordResetEmail({ name: updated.rows[0]?.name, resetUrl });
      // Sent through after(): the response is not delayed (known and unknown accounts answer alike)
      // and the platform keeps the invocation alive until the send finishes, which a bare
      // un-awaited promise does not guarantee on serverless hosts.
      after(() =>
        sendEmail({ to: email, ...mail }, process.env.NODE_ENV === "development" ? resetUrl : undefined).catch(
          () => undefined
        )
      );
    }

    return NextResponse.json(GENERIC_RESPONSE);
  } catch (error: unknown) {
    console.error("Forgot Password Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Failed to process password reset request." },
      { status: 500 }
    );
  }
}

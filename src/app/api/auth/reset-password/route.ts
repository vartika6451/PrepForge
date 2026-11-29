import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { passwordSchema } from "@/lib/security/password";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { hashResetToken, isWellFormedResetToken } from "@/lib/security/tokens";

const resetSchema = z
  .object({
    token: z.string().refine(isWellFormedResetToken, "Invalid or expired reset token. Please request a new one."),
    password: passwordSchema,
    confirmPassword: z.string()
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export async function POST(req: NextRequest) {
  try {
    const limited = enforceRateLimit(req, { name: "reset-password", limit: 10, windowMs: 15 * 60 * 1000 });
    if (limited) return limited;

    const body = await req.json().catch(() => null);
    const parsed = resetSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const { token, password } = parsed.data;
    const newHash = await hashPassword(password);

    // Single atomic statement: consume the token, set the password and bump
    // token_version so every existing session is signed out.
    const updated = await query(
      `UPDATE users
       SET password_hash = $1,
           reset_token = NULL,
           reset_token_expires = NULL,
           token_version = token_version + 1,
           updated_at = NOW()
       WHERE reset_token = $2 AND reset_token_expires > NOW()
       RETURNING id`,
      [newHash, hashResetToken(token)]
    );

    if (!updated.rowCount) {
      return NextResponse.json(
        { error: "Invalid or expired reset token. Please request a new one." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Password reset successful. Sign in with your new password."
    });
  } catch (error: unknown) {
    console.error("Reset Password Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Failed to reset password. Please try again." },
      { status: 500 }
    );
  }
}

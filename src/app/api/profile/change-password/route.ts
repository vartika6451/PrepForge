import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getCurrentUser,
  verifyPassword,
  hashPassword,
  revokeAllSessions,
  createSessionToken,
  setSessionCookie
} from "@/lib/auth";
import { query } from "@/lib/db";
import { passwordSchema } from "@/lib/security/password";
import { enforceRateLimit } from "@/lib/security/rate-limit";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required").max(256),
    newPassword: passwordSchema,
    confirmPassword: z.string()
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"]
  });

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, { name: "change-password", limit: 5, windowMs: 15 * 60 * 1000 }, user.id);
    if (limited) return limited;

    const parsed = changePasswordSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = parsed.data;

    const userRes = await query("SELECT password_hash FROM users WHERE id = $1", [user.id]);
    const hash = userRes.rows[0]?.password_hash;

    if (!hash) {
      return NextResponse.json(
        { error: "This account uses OAuth login and does not have a local password." },
        { status: 400 }
      );
    }

    if (!(await verifyPassword(currentPassword, hash))) {
      return NextResponse.json({ error: "Incorrect current password." }, { status: 400 });
    }

    const newHash = await hashPassword(newPassword);
    await query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [newHash, user.id]);

    // Sign out every other device, then keep this browser signed in with a fresh token.
    const tokenVersion = await revokeAllSessions(user.id);
    await setSessionCookie(await createSessionToken({ id: user.id, tokenVersion }));

    return NextResponse.json({ message: "Password updated. Other devices have been signed out." });
  } catch (error: unknown) {
    console.error("Change Password Error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to change password." }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, clearSessionCookie, verifyPassword } from "@/lib/auth";
import { query } from "@/lib/db";
import { enforceRateLimit } from "@/lib/security/rate-limit";

const deleteSchema = z.object({
  password: z.string().min(1, "Enter your current password to confirm.").max(256)
});

/**
 * Permanently deletes the signed-in user. Requires the current password so a
 * stolen or left-open session cannot destroy the account on its own.
 */
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, { name: "delete-account", limit: 5, windowMs: 15 * 60 * 1000 }, user.id);
    if (limited) return limited;

    const parsed = deleteSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
    }

    const hashRes = await query<{ password_hash: string | null }>(
      "SELECT password_hash FROM users WHERE id = $1",
      [user.id]
    );
    const hash = hashRes.rows[0]?.password_hash;
    if (!hash || !(await verifyPassword(parsed.data.password, hash))) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 403 });
    }

    // ON DELETE CASCADE removes profiles, tasks, progress, bookmarks, etc.
    await query("DELETE FROM users WHERE id = $1", [user.id]);
    await clearSessionCookie();

    return NextResponse.json({ message: "Account deleted successfully." });
  } catch (error: unknown) {
    console.error("Delete Account Error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to delete account." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { getCurrentUser, clearSessionCookie } from "@/lib/auth";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      // Drop a cookie that is expired, revoked (password changed) or belongs to a
      // deleted user. Without this, proxy.ts would keep treating the browser as
      // signed in and bounce it between /login and /dashboard.
      await clearSessionCookie();
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const [profileRes, prefRes] = await Promise.all([
      query(
        `SELECT full_name, headline, target_role, target_companies, education_level,
                experience_level, target_date, daily_study_hours, preferred_days,
                focus_areas, preferred_language, onboarding_completed, bio
         FROM profiles
         WHERE user_id = $1`,
        [user.id]
      ),
      query(
        `SELECT theme, email_notifications, task_reminders, streak_alerts, weekly_digest
         FROM user_preferences
         WHERE user_id = $1`,
        [user.id]
      )
    ]);

    return NextResponse.json({
      user,
      profile: profileRes.rows[0] || null,
      preferences: prefRes.rows[0] || null
    });
  } catch (error: unknown) {
    console.error("GET /api/auth/me Error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to load session." }, { status: 500 });
  }
}

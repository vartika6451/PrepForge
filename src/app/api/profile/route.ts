import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isoDateSchema } from "@/lib/validation/tasks";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { timeZoneSchema } from "@/lib/validation/timezone";

export const dynamic = "force-dynamic";

const optionalText = (max: number) => z.string().trim().max(max).nullish();
const textList = z.array(z.string().trim().min(1).max(80)).max(20).nullish();

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).nullish(),
  headline: optionalText(160),
  targetRole: optionalText(100),
  targetCompanies: textList,
  educationLevel: optionalText(60),
  experienceLevel: optionalText(60),
  targetDate: isoDateSchema.nullish(),
  dailyStudyHours: z.number().min(0).max(16).nullish(),
  preferredDays: textList,
  focusAreas: textList,
  preferredLanguage: optionalText(40),
  bio: optionalText(1000),
  timezone: timeZoneSchema.nullish()
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const res = await query(
      `SELECT u.id, u.name, u.email, u.avatar_url, u.provider, u.created_at,
              p.full_name, p.headline, p.target_role, p.target_companies,
              p.education_level, p.experience_level, p.target_date,
              p.daily_study_hours, p.preferred_days, p.focus_areas,
              p.preferred_language, p.onboarding_completed, p.bio, p.timezone
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [user.id]
    );

    return NextResponse.json({ profile: res.rows[0] });
  } catch (error) {
    console.error("GET Profile Error:", error);
    return NextResponse.json({ error: "Failed to fetch profile." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = updateProfileSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return NextResponse.json(
        { error: issue ? `${issue.path.join(".") || "profile"}: ${issue.message}` : "Invalid profile data" },
        { status: 400 }
      );
    }

    const {
      fullName,
      headline,
      targetRole,
      targetCompanies,
      educationLevel,
      experienceLevel,
      targetDate,
      dailyStudyHours,
      preferredDays,
      focusAreas,
      preferredLanguage,
      bio,
      timezone
    } = parsed.data;

    // Update profile
    await query(
      `UPDATE profiles
       SET full_name = COALESCE($1, full_name),
           headline = COALESCE($2, headline),
           target_role = COALESCE($3, target_role),
           target_companies = COALESCE($4, target_companies),
           education_level = COALESCE($5, education_level),
           experience_level = COALESCE($6, experience_level),
           target_date = COALESCE($7, target_date),
           daily_study_hours = COALESCE($8, daily_study_hours),
           preferred_days = COALESCE($9, preferred_days),
           focus_areas = COALESCE($10, focus_areas),
           preferred_language = COALESCE($11, preferred_language),
           bio = COALESCE($12, bio),
           timezone = COALESCE($14, timezone),
           updated_at = NOW()
       WHERE user_id = $13`,
      [
        fullName,
        headline,
        targetRole,
        targetCompanies,
        educationLevel,
        experienceLevel,
        targetDate || null,
        dailyStudyHours,
        preferredDays,
        focusAreas,
        preferredLanguage,
        bio,
        user.id,
        timezone ?? null
      ]
    );

    if (fullName) {
      await query("UPDATE users SET name = $1 WHERE id = $2", [fullName, user.id]);
    }

    return NextResponse.json({ message: "Profile updated successfully." });
  } catch (error) {
    console.error("PUT Profile Error:", error);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}

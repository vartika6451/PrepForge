import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withTransaction } from "@/lib/db";
import { hashPassword, createSessionToken, setSessionCookie } from "@/lib/auth";
import { passwordSchema } from "@/lib/security/password";
import { enforceRateLimit } from "@/lib/security/rate-limit";

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
    email: z.string().email("Please provide a valid email address").max(254).toLowerCase().trim(),
    password: passwordSchema,
    confirmPassword: z.string(),
    termsAccepted: z.boolean().refine(val => val === true, {
      message: "You must accept the terms and conditions"
    })
  })
  .refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export async function POST(req: NextRequest) {
  try {
    const limited = enforceRateLimit(req, { name: "register", limit: 5, windowMs: 60 * 60 * 1000 });
    if (limited) return limited;

    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const { fullName, email, password } = parsed.data;
    const passwordHash = await hashPassword(password);

    // All four inserts succeed or none do. ON CONFLICT avoids a check-then-insert race.
    const user = await withTransaction(async client => {
      const userResult = await client.query(
        `INSERT INTO users (name, email, password_hash, provider, email_verified)
         VALUES ($1, $2, $3, 'local', FALSE)
         ON CONFLICT (email) DO NOTHING
         RETURNING id, name, email, avatar_url, token_version`,
        [fullName, email, passwordHash]
      );
      const created = userResult.rows[0];
      if (!created) return null;

      await client.query(
        `INSERT INTO profiles (user_id, full_name, onboarding_completed) VALUES ($1, $2, FALSE)`,
        [created.id, fullName]
      );
      await client.query(
        `INSERT INTO user_preferences (user_id, theme, email_notifications, task_reminders, streak_alerts)
         VALUES ($1, 'dark', TRUE, TRUE, TRUE)`,
        [created.id]
      );
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type, link_url)
         VALUES ($1, 'Welcome to PrepForge', 'Complete onboarding to generate your personalized study plan.', 'system', '/onboarding')`,
        [created.id]
      );
      return created;
    });

    if (!user) {
      return NextResponse.json(
        { error: "An account with this email address already exists. Please log in." },
        { status: 409 }
      );
    }

    const token = await createSessionToken({ id: user.id, tokenVersion: user.token_version });
    await setSessionCookie(token, false);

    return NextResponse.json(
      {
        message: "Account created successfully",
        user: { id: user.id, name: user.name, email: user.email, onboardingCompleted: false }
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Register Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "An unexpected error occurred while creating your account. Please try again." },
      { status: 500 }
    );
  }
}

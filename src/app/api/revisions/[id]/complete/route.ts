import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { addDaysToDateString } from "@/lib/time";
import { getUserToday } from "@/lib/user-time";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: revId } = await params;
    const body = await req.json().catch(() => ({}));

    // Find revision
    const revRes = await query(
      "SELECT * FROM revision_schedules WHERE id = $1 AND user_id = $2",
      [revId, user.id]
    );

    if (revRes.rowCount === 0) {
      return NextResponse.json({ error: "Revision not found." }, { status: 404 });
    }

    const rev = revRes.rows[0];

    // Only the first completion counts. The is_completed = FALSE guard makes a
    // repeated or concurrent request a no-op instead of a double count.
    const completed = await query(
      `UPDATE revision_schedules
       SET is_completed = TRUE, completed_at = NOW(), notes = COALESCE($1, notes), updated_at = NOW()
       WHERE id = $2 AND user_id = $3 AND is_completed = FALSE`,
      [body.notes || null, revId, user.id]
    );

    if (!completed.rowCount) {
      return NextResponse.json(
        { error: "Revision already completed.", nextScheduledDate: null },
        { status: 409 }
      );
    }

    // Track revision counters on the progress row (no-op when the user has none)
    await query(
      `UPDATE user_question_progress
       SET revised_count = revised_count + 1, last_revised_at = NOW(), updated_at = NOW()
       WHERE user_id = $1 AND question_id = $2`,
      [user.id, rev.question_id]
    );

    // Schedule next spaced interval (e.g. 7 days if previously 3, 14 days if previously 7)
    let nextScheduledDate = null;
    if (body.scheduleNext !== false) {
      const nextInterval = (rev.interval_days || 3) * 2;
      const nextDateStr = addDaysToDateString(await getUserToday(user.id), nextInterval);

      await query(
        `INSERT INTO revision_schedules (
          user_id, question_id, scheduled_date, interval_days, repetition_number, notes
        ) VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT DO NOTHING`,
        [
          user.id,
          rev.question_id,
          nextDateStr,
          nextInterval,
          (rev.repetition_number || 1) + 1,
          `Spaced repetition iteration #${(rev.repetition_number || 1) + 1}`
        ]
      );
      nextScheduledDate = nextDateStr;
    }

    return NextResponse.json({
      message: "Revision marked complete!",
      nextScheduledDate
    });
  } catch (error) {
    console.error("Complete Revision Error:", error);
    return NextResponse.json({ error: "Failed to complete revision." }, { status: 500 });
  }
}

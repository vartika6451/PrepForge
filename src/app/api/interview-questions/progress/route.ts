import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { interviewRevisedSchema } from "@/lib/validation/interview";

export const dynamic = "force-dynamic";

interface StateRow {
  id: string;
  status: string;
  revised_count: number | null;
  last_revised_at: string | null;
  is_bookmarked: boolean;
}

/**
 * Per-user state for interview questions: status, bookmark, revision count and last revised time.
 * Only questions the user has touched are returned.
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await query<StateRow>(
      `SELECT q.id,
              COALESCE(uqp.status, 'not_started') AS status,
              uqp.revised_count,
              uqp.last_revised_at,
              (b.id IS NOT NULL) AS is_bookmarked
       FROM questions q
       LEFT JOIN user_question_progress uqp ON uqp.question_id = q.id AND uqp.user_id = $1
       LEFT JOIN user_bookmarks b
         ON b.item_id = q.id AND b.item_type = 'interview_question' AND b.user_id = $1
       WHERE q.id LIKE 'iq-%' AND (uqp.id IS NOT NULL OR b.id IS NOT NULL)`,
      [user.id]
    );

    const items: Record<
      string,
      { status: string; isBookmarked: boolean; revisedCount: number; lastRevisedAt: string | null }
    > = {};
    for (const row of result.rows) {
      items[row.id] = {
        status: row.status,
        isBookmarked: row.is_bookmarked,
        revisedCount: row.revised_count ?? 0,
        lastRevisedAt: row.last_revised_at
      };
    }

    return NextResponse.json({ items });
  } catch (error) {
    console.error("GET Interview Progress Error:", error);
    return NextResponse.json({ error: "Failed to load interview progress." }, { status: 500 });
  }
}

/** Marks one interview question as revised now: increments revised_count and sets last_revised_at. */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = interviewRevisedSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }
    const { questionId } = parsed.data;

    const exists = await query("SELECT 1 FROM questions WHERE id = $1", [questionId]);
    if (exists.rowCount === 0) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const result = await query<{ revised_count: number; last_revised_at: string }>(
      `INSERT INTO user_question_progress (
         user_id, question_id, status, revised_count, last_revised_at, attempts_count
       ) VALUES ($1, $2, 'learning', 1, NOW(), 0)
       ON CONFLICT (user_id, question_id)
       DO UPDATE SET
         revised_count = user_question_progress.revised_count + 1,
         last_revised_at = NOW(),
         updated_at = NOW()
       RETURNING revised_count, last_revised_at`,
      [user.id, questionId]
    );

    const row = result.rows[0];
    return NextResponse.json({
      questionId,
      revisedCount: row.revised_count,
      lastRevisedAt: row.last_revised_at
    });
  } catch (error) {
    console.error("POST Interview Progress Error:", error);
    return NextResponse.json({ error: "Failed to mark question as revised." }, { status: 500 });
  }
}

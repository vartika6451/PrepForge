import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { occurrenceSchema, uuidSchema } from "@/lib/validation/tasks";
import { expandRecurrence, isRecurring } from "@/lib/recurrence";

interface RouteParams {
  params: Promise<{ id: string }>;
}

type Outcome = "ok" | "not_found" | "invalid_date";

/**
 * Mark one later occurrence of a recurring task done or pending. The first
 * occurrence (the task's own due date) is changed with PATCH /api/tasks/[id].
 */
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: rawId } = await params;
    const idCheck = uuidSchema.safeParse(rawId);
    if (!idCheck.success) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }
    const taskId = idCheck.data;

    const parsed = occurrenceSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid occurrence update" },
        { status: 400 }
      );
    }
    const { date, isCompleted } = parsed.data;

    const outcome = await withTransaction<Outcome>(async client => {
      const taskRes = await client.query(
        `SELECT estimated_minutes, repeat_days, due_date::text AS due_date
         FROM tasks WHERE id = $1 AND user_id = $2 FOR UPDATE`,
        [taskId, user.id]
      );
      if (taskRes.rowCount === 0) return "not_found";
      const task = taskRes.rows[0] as {
        estimated_minutes: number | null;
        repeat_days: string[] | null;
        due_date: string;
      };

      const dueDate = task.due_date.slice(0, 10);
      const isLaterOccurrence =
        date !== dueDate &&
        isRecurring(task.repeat_days) &&
        expandRecurrence(dueDate, task.repeat_days, date, date).includes(date);
      if (!isLaterOccurrence) return "invalid_date";

      const minutes = task.estimated_minutes ?? 45;
      if (isCompleted) {
        const inserted = await client.query(
          `INSERT INTO task_completions (task_id, user_id, completion_date, actual_minutes)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (task_id, completion_date) DO NOTHING
           RETURNING id`,
          [taskId, user.id, date, minutes]
        );
        if (inserted.rowCount) {
          await client.query(
            `INSERT INTO daily_activity (user_id, activity_date, tasks_completed, study_minutes)
             VALUES ($1, $2, 1, $3)
             ON CONFLICT (user_id, activity_date)
             DO UPDATE SET tasks_completed = daily_activity.tasks_completed + 1,
                           study_minutes = daily_activity.study_minutes + $3,
                           updated_at = NOW()`,
            [user.id, date, minutes]
          );
        }
      } else {
        const removed = await client.query(
          `DELETE FROM task_completions WHERE task_id = $1 AND user_id = $2 AND completion_date = $3
           RETURNING actual_minutes`,
          [taskId, user.id, date]
        );
        if (removed.rowCount) {
          const removedMinutes = (removed.rows[0] as { actual_minutes: number | null }).actual_minutes ?? 0;
          await client.query(
            `UPDATE daily_activity
             SET tasks_completed = GREATEST(0, tasks_completed - 1),
                 study_minutes = GREATEST(0, study_minutes - $3),
                 updated_at = NOW()
             WHERE user_id = $1 AND activity_date = $2`,
            [user.id, date, removedMinutes]
          );
        }
      }
      return "ok";
    });

    if (outcome === "not_found") {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }
    if (outcome === "invalid_date") {
      return NextResponse.json({ error: "Date is not a later occurrence of this task." }, { status: 400 });
    }
    return NextResponse.json({ date, isCompleted });
  } catch (error: unknown) {
    console.error("POST Task Occurrence Error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to update occurrence." }, { status: 500 });
  }
}

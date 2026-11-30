import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { updateTaskSchema, uuidSchema } from "@/lib/validation/tasks";
import { toLocalDateString } from "@/lib/dates";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// pg parses DATE columns to local midnight, so format with local getters.
function toDateString(value: unknown): string {
  if (value instanceof Date) return toLocalDateString(value);
  if (typeof value === "string" && value) return value.slice(0, 10);
  return toLocalDateString();
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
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

    const parsed = updateTaskSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid task update" },
        { status: 400 }
      );
    }
    const body = parsed.data;

    const updatedTask = await withTransaction(async client => {
      // Ownership check + row lock so concurrent toggles cannot double-count stats.
      const taskRes = await client.query(
        "SELECT * FROM tasks WHERE id = $1 AND user_id = $2 FOR UPDATE",
        [taskId, user.id]
      );
      if (taskRes.rowCount === 0) return null;
      const currentTask = taskRes.rows[0];
      const completionDate = toDateString(currentTask.due_date);
      const wasCompleted = Boolean(currentTask.is_completed);

      if (body.isCompleted === true && !wasCompleted) {
        const actualMinutes = body.actualMinutes ?? currentTask.estimated_minutes ?? 45;

        await client.query(
          `UPDATE tasks SET is_completed = TRUE, completed_at = NOW(), updated_at = NOW()
           WHERE id = $1 AND user_id = $2`,
          [taskId, user.id]
        );
        await client.query(
          `INSERT INTO task_completions (task_id, user_id, completion_date, actual_minutes, notes)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (task_id, completion_date)
           DO UPDATE SET actual_minutes = $4, completed_at = NOW()`,
          [taskId, user.id, completionDate, actualMinutes, body.notes ?? ""]
        );
        await client.query(
          `INSERT INTO daily_activity (user_id, activity_date, tasks_completed, study_minutes)
           VALUES ($1, $2, 1, $3)
           ON CONFLICT (user_id, activity_date)
           DO UPDATE SET
             tasks_completed = daily_activity.tasks_completed + 1,
             study_minutes = daily_activity.study_minutes + $3,
             updated_at = NOW()`,
          [user.id, completionDate, actualMinutes]
        );

        if (currentTask.related_question_id) {
          const statusVal = currentTask.category === "dsa" ? "solved" : "mastered";
          await client.query(
            `INSERT INTO user_question_progress (user_id, question_id, status, solved_at, attempts_count)
             SELECT $1, q.id, $3, NOW(), 1 FROM questions q WHERE q.id = $2
             ON CONFLICT (user_id, question_id)
             DO UPDATE SET status = $3, solved_at = NOW(), attempts_count = user_question_progress.attempts_count + 1`,
            [user.id, currentTask.related_question_id, statusVal]
          );
          const counter =
            currentTask.category === "dsa" ? "dsa_solved" : currentTask.category === "development" ? "dev_completed" : null;
          if (counter) {
            await client.query(
              `UPDATE daily_activity SET ${counter} = ${counter} + 1 WHERE user_id = $1 AND activity_date = $2`,
              [user.id, completionDate]
            );
          }
        }
      } else if (body.isCompleted === false && wasCompleted) {
        const completion = await client.query(
          `DELETE FROM task_completions WHERE task_id = $1 AND user_id = $2 RETURNING actual_minutes`,
          [taskId, user.id]
        );
        const minutesToRemove = completion.rows.reduce(
          (sum: number, row: { actual_minutes: number | null }) => sum + (row.actual_minutes ?? 0),
          0
        );

        await client.query(
          `UPDATE tasks SET is_completed = FALSE, completed_at = NULL, updated_at = NOW()
           WHERE id = $1 AND user_id = $2`,
          [taskId, user.id]
        );
        await client.query(
          `UPDATE daily_activity
           SET tasks_completed = GREATEST(0, tasks_completed - 1),
               study_minutes = GREATEST(0, study_minutes - $3),
               updated_at = NOW()
           WHERE user_id = $1 AND activity_date = $2`,
          [user.id, completionDate, minutesToRemove]
        );
      }

      const sets: string[] = [];
      const values: unknown[] = [];
      const add = (column: string, value: unknown) => {
        values.push(value);
        sets.push(`${column} = $${values.length}`);
      };
      if (body.dueDate !== undefined) add("due_date", body.dueDate);
      if (body.title !== undefined) add("title", body.title);
      if (body.description !== undefined) add("description", body.description);
      if (body.category !== undefined) add("category", body.category);
      if (body.priority !== undefined) add("priority", body.priority);
      if (body.estimatedMinutes !== undefined) add("estimated_minutes", body.estimatedMinutes);
      if (body.repeatDays !== undefined) {
        add("repeat_days", body.repeatDays && body.repeatDays.length > 0 ? body.repeatDays : null);
      }
      if (sets.length > 0) {
        values.push(taskId, user.id);
        await client.query(
          `UPDATE tasks SET ${sets.join(", ")}, updated_at = NOW()
           WHERE id = $${values.length - 1} AND user_id = $${values.length}`,
          values
        );
      }

      const result = await client.query("SELECT * FROM tasks WHERE id = $1 AND user_id = $2", [taskId, user.id]);
      return result.rows[0];
    });

    if (!updatedTask) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }
    return NextResponse.json({ task: updatedTask });
  } catch (error: unknown) {
    console.error("PATCH Task Error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to update task." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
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

    const result = await query("DELETE FROM tasks WHERE id = $1 AND user_id = $2", [idCheck.data, user.id]);
    if (!result.rowCount) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Task deleted successfully" });
  } catch (error: unknown) {
    console.error("DELETE Task Error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to delete task." }, { status: 500 });
  }
}

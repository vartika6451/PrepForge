import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { getUserToday } from "@/lib/user-time";
import { isoDateSchema } from "@/lib/validation/tasks";
import { TASK_CATEGORIES } from "@/lib/task-categories";
import { listDates } from "@/lib/calendar-range";
import { expandRecurrence, getDayStatus, isRecurring, isTaskMissed } from "@/lib/recurrence";

export const dynamic = "force-dynamic";

/** Longest window the summary will build, in days (a six-week month grid is 42). */
const MAX_WINDOW_DAYS = 100;

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  category: string;
  priority: string;
  estimated_minutes: number | null;
  due_date: string;
  is_completed: boolean;
  completed_at: string | null;
  related_question_id: string | null;
  repeat_days: string[] | null;
}

interface CalendarTask extends TaskRow {
  /** True when the task repeats on weekdays. */
  is_recurring: boolean;
  /** True for a computed later occurrence (not a stored row). */
  is_occurrence: boolean;
  /** Past its date and not completed. */
  is_missed: boolean;
}

interface ActivityRow {
  date_str: string;
  study_minutes: number | null;
  dsa_solved: number | null;
  dev_completed: number | null;
  reflection_notes: string | null;
}

interface CompletionRow {
  task_id: string;
  completion_date: string;
}

const PRIORITY_ORDER: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const category = searchParams.get("category"); // optional filter

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: "startDate and endDate parameters are required" },
        { status: 400 }
      );
    }
    if (!isoDateSchema.safeParse(startDate).success || !isoDateSchema.safeParse(endDate).success) {
      return NextResponse.json({ error: "Dates must be in YYYY-MM-DD format." }, { status: 400 });
    }
    const dates = listDates(startDate, endDate);
    if (dates.length === 0 || dates[dates.length - 1] !== endDate || dates.length > MAX_WINDOW_DAYS) {
      return NextResponse.json({ error: "Date range is invalid or too long." }, { status: 400 });
    }
    const categoryFilter =
      category && category !== "all" && (TASK_CATEGORIES as readonly string[]).includes(category) ? category : null;
    if (category && category !== "all" && !categoryFilter) {
      return NextResponse.json({ error: "Unknown category." }, { status: 400 });
    }

    const todayStr = await getUserToday(user.id);

    // 1. Stored tasks due inside the window (this includes the first occurrence of recurring tasks).
    const taskParams: unknown[] = [user.id, startDate, endDate];
    let categorySql = "";
    if (categoryFilter) {
      taskParams.push(categoryFilter);
      categorySql = " AND t.category = $4";
    }
    const recurringCategorySql = categoryFilter ? " AND t.category = $3" : "";
    const tasksRes = await query<TaskRow>(
      `SELECT t.id, t.title, t.description, t.category, t.priority,
              t.estimated_minutes, t.due_date::text AS due_date, t.is_completed, t.completed_at,
              t.related_question_id, t.repeat_days
       FROM tasks t
       WHERE t.user_id = $1 AND t.due_date >= $2 AND t.due_date <= $3${categorySql}`,
      taskParams
    );

    // 2. Recurring tasks that started on or before the window end: compute later occurrences.
    const recurringRes = await query<TaskRow>(
      `SELECT t.id, t.title, t.description, t.category, t.priority,
              t.estimated_minutes, t.due_date::text AS due_date, t.is_completed, t.completed_at,
              t.related_question_id, t.repeat_days
       FROM tasks t
       WHERE t.user_id = $1 AND t.due_date <= $2
         AND t.repeat_days IS NOT NULL AND cardinality(t.repeat_days) > 0${recurringCategorySql}`,
      categoryFilter ? [user.id, endDate, categoryFilter] : [user.id, endDate]
    );
    const recurringTasks = recurringRes.rows.filter(t => isRecurring(t.repeat_days));

    const completedByTask = new Map<string, Set<string>>();
    if (recurringTasks.length > 0) {
      const completionsRes = await query<CompletionRow>(
        `SELECT task_id, completion_date::text AS completion_date
         FROM task_completions
         WHERE user_id = $1 AND task_id = ANY($2::uuid[])
           AND completion_date >= $3 AND completion_date <= $4`,
        [user.id, recurringTasks.map(t => t.id), startDate, endDate]
      );
      for (const row of completionsRes.rows) {
        const set = completedByTask.get(row.task_id) ?? new Set<string>();
        set.add(row.completion_date);
        completedByTask.set(row.task_id, set);
      }
    }

    // 3. Group tasks and computed occurrences by date.
    const tasksByDate = new Map<string, CalendarTask[]>();
    const push = (date: string, task: CalendarTask) => {
      const list = tasksByDate.get(date) ?? [];
      list.push(task);
      tasksByDate.set(date, list);
    };
    for (const t of tasksRes.rows) {
      push(t.due_date, {
        ...t,
        is_recurring: isRecurring(t.repeat_days),
        is_occurrence: false,
        is_missed: isTaskMissed(t.due_date, t.is_completed, todayStr)
      });
    }
    for (const t of recurringTasks) {
      const done = completedByTask.get(t.id);
      for (const date of expandRecurrence(t.due_date, t.repeat_days, startDate, endDate)) {
        if (date === t.due_date) continue;
        const isCompleted = done?.has(date) ?? false;
        push(date, {
          ...t,
          due_date: date,
          is_completed: isCompleted,
          completed_at: null,
          is_recurring: true,
          is_occurrence: true,
          is_missed: isTaskMissed(date, isCompleted, todayStr)
        });
      }
    }

    // 4. Daily activity (study minutes, reflections).
    const actRes = await query<ActivityRow>(
      `SELECT activity_date::text AS date_str, dsa_solved, dev_completed, study_minutes, reflection_notes
       FROM daily_activity
       WHERE user_id = $1 AND activity_date >= $2 AND activity_date <= $3`,
      [user.id, startDate, endDate]
    );
    const activityByDate = new Map<string, ActivityRow>();
    for (const row of actRes.rows) activityByDate.set(row.date_str, row);

    // 5. Day summaries.
    const daysData: Record<string, Record<string, unknown> & { planned: number; completed: number; missed: number; studyMinutes: number; dsaSolved: number }> = {};
    const byCategory: Record<string, { planned: number; completed: number }> = {};

    for (const dStr of dates) {
      const dayTasks = (tasksByDate.get(dStr) ?? []).sort(
        (a, b) =>
          Number(a.is_completed) - Number(b.is_completed) ||
          (PRIORITY_ORDER[a.priority] ?? 4) - (PRIORITY_ORDER[b.priority] ?? 4) ||
          a.title.localeCompare(b.title)
      );
      const act = activityByDate.get(dStr);

      const planned = dayTasks.length;
      const completed = dayTasks.filter(t => t.is_completed).length;
      const missed = dayTasks.filter(t => t.is_missed).length;

      for (const t of dayTasks) {
        const entry = byCategory[t.category] ?? { planned: 0, completed: 0 };
        entry.planned += 1;
        if (t.is_completed) entry.completed += 1;
        byCategory[t.category] = entry;
      }

      daysData[dStr] = {
        date: dStr,
        isToday: dStr === todayStr,
        isPast: dStr < todayStr,
        status: getDayStatus(planned, completed, dStr, todayStr),
        planned,
        completed,
        remaining: planned - completed,
        missed,
        completionRate: planned > 0 ? Math.round((completed / planned) * 100) : 0,
        studyMinutes: act?.study_minutes || completed * 45,
        dsaSolved: act?.dsa_solved || dayTasks.filter(t => t.category === "dsa" && t.is_completed).length,
        devCompleted:
          act?.dev_completed || dayTasks.filter(t => t.category === "development" && t.is_completed).length,
        tasks: dayTasks,
        reflectionNotes: act?.reflection_notes || ""
      };
    }

    // Overall date range metrics
    const allDays = Object.values(daysData);
    const totalPlanned = allDays.reduce((acc, d) => acc + d.planned, 0);
    const totalCompleted = allDays.reduce((acc, d) => acc + d.completed, 0);
    const totalMissed = allDays.reduce((acc, d) => acc + d.missed, 0);
    const totalStudyMinutes = allDays.reduce((acc, d) => acc + d.studyMinutes, 0);
    const totalDsaSolved = allDays.reduce((acc, d) => acc + d.dsaSolved, 0);

    return NextResponse.json({
      startDate,
      endDate,
      today: todayStr,
      summary: {
        totalPlanned,
        totalCompleted,
        totalMissed,
        totalStudyMinutes,
        totalDsaSolved,
        overallCompletionRate: totalPlanned > 0 ? Math.round((totalCompleted / totalPlanned) * 100) : 0,
        byCategory
      },
      days: daysData
    });
  } catch (error) {
    console.error("Calendar Summary Error:", error);
    return NextResponse.json(
      { error: "Failed to generate calendar summary." },
      { status: 500 }
    );
  }
}

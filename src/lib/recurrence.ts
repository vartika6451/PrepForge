/**
 * Pure helpers for recurring tasks and missed-task logic.
 *
 * A recurring task is one row in `tasks` whose `due_date` is the first
 * occurrence and whose `repeat_days` lists weekdays. Later occurrences are
 * never stored. They are computed from the row, and their completion state
 * comes from `task_completions` rows keyed by (task_id, completion_date).
 * All dates are YYYY-MM-DD strings and all arithmetic is timezone free.
 */

export const REPEAT_DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
export type RepeatDay = (typeof REPEAT_DAYS)[number];

export const REPEAT_DAY_LABELS: Record<RepeatDay, string> = {
  sun: "Sun",
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat"
};

/** Longest range expandRecurrence will walk, as a guard against runaway loops. */
export const MAX_EXPANSION_DAYS = 400;

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcMs(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y!, m! - 1, d!);
}

function fromUtcMs(ms: number): string {
  return new Date(ms).toISOString().split("T")[0]!;
}

/** Weekday key (sun..sat) of a YYYY-MM-DD date. */
export function getRepeatDay(date: string): RepeatDay {
  return REPEAT_DAYS[new Date(toUtcMs(date)).getUTCDay()]!;
}

export function isRepeatDay(value: unknown): value is RepeatDay {
  return typeof value === "string" && (REPEAT_DAYS as readonly string[]).includes(value);
}

/** True when the task repeats on at least one valid weekday. */
export function isRecurring(repeatDays: readonly string[] | null | undefined): boolean {
  return Array.isArray(repeatDays) && repeatDays.some(isRepeatDay);
}

/**
 * Dates in [rangeStart, rangeEnd] on which a recurring task occurs, ascending.
 * Occurrences start on `anchorDate` (the first occurrence, always included when
 * in range even if its weekday is not listed) and then follow `repeatDays`.
 * A task with no valid repeat days occurs only on its anchor date.
 */
export function expandRecurrence(
  anchorDate: string,
  repeatDays: readonly string[] | null | undefined,
  rangeStart: string,
  rangeEnd: string
): string[] {
  const anchor = toUtcMs(anchorDate);
  const start = Math.max(toUtcMs(rangeStart), anchor);
  const end = toUtcMs(rangeEnd);
  if (end < start) return [];

  const days = new Set((repeatDays ?? []).filter(isRepeatDay));
  const result: string[] = [];
  const lastMs = Math.min(end, start + MAX_EXPANSION_DAYS * DAY_MS);
  for (let ms = start; ms <= lastMs; ms += DAY_MS) {
    const date = fromUtcMs(ms);
    if (ms === anchor || days.has(getRepeatDay(date))) result.push(date);
  }
  return result;
}

export interface RecurringTaskInput {
  id: string;
  dueDate: string;
  repeatDays: readonly string[] | null;
  isCompleted: boolean;
}

export interface TaskOccurrence {
  taskId: string;
  date: string;
  isCompleted: boolean;
  /** True for the stored first occurrence (the task's own due date). */
  isAnchor: boolean;
  isRecurring: boolean;
}

/**
 * Occurrences of tasks inside a date range. `completedDates` maps a task id to
 * the dates on which it was completed (from task_completions). The anchor
 * occurrence uses the task's own `isCompleted`.
 */
export function expandTasksInRange(
  tasks: readonly RecurringTaskInput[],
  completedDates: Readonly<Record<string, readonly string[]>>,
  rangeStart: string,
  rangeEnd: string
): TaskOccurrence[] {
  const out: TaskOccurrence[] = [];
  for (const task of tasks) {
    const recurring = isRecurring(task.repeatDays);
    const done = new Set(completedDates[task.id] ?? []);
    for (const date of expandRecurrence(task.dueDate, task.repeatDays, rangeStart, rangeEnd)) {
      const isAnchor = date === task.dueDate;
      out.push({
        taskId: task.id,
        date,
        isAnchor,
        isRecurring: recurring,
        isCompleted: isAnchor ? task.isCompleted : done.has(date)
      });
    }
  }
  return out.sort((a, b) => (a.date === b.date ? a.taskId.localeCompare(b.taskId) : a.date.localeCompare(b.date)));
}

/** A task is missed when its date is before today and it is not completed. Today itself is not missed. */
export function isTaskMissed(date: string, isCompleted: boolean, today: string): boolean {
  return !isCompleted && date < today;
}

export type DayStatus = "completed" | "partial" | "missed" | "future" | "rest";

/** Status of a calendar day from its task counts. */
export function getDayStatus(planned: number, completed: number, date: string, today: string): DayStatus {
  if (planned === 0) return "rest";
  if (completed === planned) return "completed";
  if (completed > 0) return "partial";
  return date < today ? "missed" : "future";
}

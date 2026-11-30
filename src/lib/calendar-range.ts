/** Date-range helpers for the calendar views. Pure, string based (YYYY-MM-DD), timezone free. */

export type CalendarView = "month" | "week" | "day";

const DAY_MS = 24 * 60 * 60 * 1000;

function parts(date: string): [number, number, number] {
  const [y, m, d] = date.split("-").map(Number);
  return [y!, m!, d!];
}

function format(ms: number): string {
  return new Date(ms).toISOString().split("T")[0]!;
}

function addDays(date: string, days: number): string {
  const [y, m, d] = parts(date);
  return format(Date.UTC(y, m - 1, d + days));
}

/** 0 (Sunday) to 6 (Saturday). */
function weekday(date: string): number {
  const [y, m, d] = parts(date);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Sunday on or before the date. */
export function startOfWeek(date: string): string {
  return addDays(date, -weekday(date));
}

/** Inclusive date range shown for the anchor date in a view. Month view is padded to whole weeks. */
export function getViewRange(anchor: string, view: CalendarView): { startDate: string; endDate: string } {
  if (view === "day") return { startDate: anchor, endDate: anchor };
  if (view === "week") {
    const start = startOfWeek(anchor);
    return { startDate: start, endDate: addDays(start, 6) };
  }
  const [y, m] = parts(anchor);
  const first = format(Date.UTC(y, m - 1, 1));
  const last = format(Date.UTC(y, m, 0));
  return { startDate: startOfWeek(first), endDate: addDays(startOfWeek(last), 6) };
}

/** Move the anchor one period back (-1) or forward (+1). Month moves clamp the day to the target month length. */
export function shiftAnchor(anchor: string, view: CalendarView, direction: -1 | 1): string {
  if (view === "day") return addDays(anchor, direction);
  if (view === "week") return addDays(anchor, 7 * direction);
  const [y, m, d] = parts(anchor);
  const daysInTarget = new Date(Date.UTC(y, m - 1 + direction + 1, 0)).getUTCDate();
  return format(Date.UTC(y, m - 1 + direction, Math.min(d, daysInTarget)));
}

/** All dates in an inclusive range. */
export function listDates(startDate: string, endDate: string): string[] {
  const out: string[] = [];
  for (let date = startDate; date <= endDate && out.length < 400; date = addDays(date, 1)) out.push(date);
  return out;
}

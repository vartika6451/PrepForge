import type { CalendarView } from "@/lib/calendar-range";

const OPTIONS = { timeZone: "UTC" } as const;

function parse(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function formatLongDate(date: string): string {
  return parse(date).toLocaleDateString("en-US", {
    ...OPTIONS,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function getDayNumber(date: string): number {
  return parse(date).getUTCDate();
}

/** Heading for the visible period: "January 2025" or "Jan 5 - Jan 11, 2025". */
export function formatPeriodLabel(anchor: string, view: CalendarView, range: { startDate: string; endDate: string }): string {
  if (view === "month") {
    return parse(anchor).toLocaleDateString("en-US", { ...OPTIONS, month: "long", year: "numeric" });
  }
  const start = parse(range.startDate).toLocaleDateString("en-US", { ...OPTIONS, month: "short", day: "numeric" });
  const end = parse(range.endDate).toLocaleDateString("en-US", { ...OPTIONS, month: "short", day: "numeric", year: "numeric" });
  return view === "day" ? end : `${start} - ${end}`;
}

export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/** Timezone used when a user has not stored one or the stored value is invalid. */
export const DEFAULT_TIME_ZONE = "UTC";

/** True when `tz` is an IANA timezone name the runtime understands (e.g. "Asia/Kolkata"). */
export function isValidTimeZone(tz: unknown): tz is string {
  if (typeof tz !== "string" || tz.length === 0 || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * YYYY-MM-DD for the calendar day of `now` in the given IANA timezone.
 * Falls back to UTC when the timezone is missing or invalid.
 */
export function getTodayInTimeZone(tz: string | null | undefined, now: Date = new Date()): string {
  const timeZone = isValidTimeZone(tz) ? tz : DEFAULT_TIME_ZONE;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(now);
  const pick = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return `${pick("year")}-${pick("month")}-${pick("day")}`;
}

/** Shift a YYYY-MM-DD string by whole days without involving any timezone. */
export function addDaysToDateString(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const shifted = new Date(Date.UTC(y!, m! - 1, d! + days));
  return shifted.toISOString().split("T")[0]!;
}

/** The browser's IANA timezone, or undefined when it cannot be determined. Call from event handlers only. */
export function getBrowserTimeZone(): string | undefined {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimeZone(tz) ? tz : undefined;
  } catch {
    return undefined;
  }
}

/**
 * YYYY-MM-DD for the calendar day of `date` in the runtime's local timezone.
 *
 * Use this instead of `date.toISOString().split("T")[0]`, which returns the
 * UTC day and is off by one for users east or west of UTC around midnight
 * (e.g. before 05:30 in India). In the browser this is the user's timezone.
 * On the server it is the server timezone, which also matches how `pg` parses
 * DATE columns (local midnight).
 */
export function toLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

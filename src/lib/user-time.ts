import { query } from "@/lib/db";
import { DEFAULT_TIME_ZONE, getTodayInTimeZone, isValidTimeZone } from "@/lib/time";

/** The user's stored timezone, or UTC when none is stored. Scoped to the given user id. */
export async function getUserTimeZone(userId: string): Promise<string> {
  const res = await query(`SELECT timezone FROM profiles WHERE user_id = $1`, [userId]);
  const tz = res.rows[0]?.timezone;
  return isValidTimeZone(tz) ? tz : DEFAULT_TIME_ZONE;
}

/** Today's YYYY-MM-DD in the user's timezone. */
export async function getUserToday(userId: string): Promise<string> {
  return getTodayInTimeZone(await getUserTimeZone(userId));
}

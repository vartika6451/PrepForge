// No imports: node's test runner loads this file directly (see tests/unit/stats.test.ts).
function addDaysToDateString(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d! + days)).toISOString().split("T")[0]!;
}

/**
 * Pure helpers behind the dashboard and analytics pages. All dates are
 * YYYY-MM-DD strings in the user's timezone; `today` is passed in by the caller.
 */

export interface Streaks {
  current: number;
  longest: number;
}

/**
 * Current and longest streak of consecutive active days.
 * The current streak stays alive when today has no activity yet but yesterday does.
 */
export function computeStreaks(activeDates: Iterable<string>, today: string): Streaks {
  const active = new Set(activeDates);
  if (active.size === 0) return { current: 0, longest: 0 };

  let current = 0;
  let cursor = active.has(today) ? today : addDaysToDateString(today, -1);
  while (active.has(cursor)) {
    current++;
    cursor = addDaysToDateString(cursor, -1);
  }

  let longest = 0;
  for (const date of active) {
    // Only count from the first day of each run.
    if (active.has(addDaysToDateString(date, -1))) continue;
    let length = 1;
    let next = addDaysToDateString(date, 1);
    while (active.has(next)) {
      length++;
      next = addDaysToDateString(next, 1);
    }
    if (length > longest) longest = length;
  }
  return { current, longest: Math.max(longest, current) };
}

/** The `count` dates ending at `today`, oldest first. */
export function getLastDates(today: string, count: number): string[] {
  const dates: string[] = [];
  for (let i = count - 1; i >= 0; i--) dates.push(addDaysToDateString(today, -i));
  return dates;
}

/** Short weekday name (Mon, Tue, ...) for a YYYY-MM-DD string. */
export function getWeekdayLabel(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

export interface MonthlyConsistency {
  /** YYYY-MM */
  month: string;
  activeDays: number;
  /** Days of the month that have happened so far (the full month for past months). */
  elapsedDays: number;
  /** Rounded 0-100 share of elapsed days that were active. */
  percent: number;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Active-day share per calendar month for the last `months` months ending with the month of `today`. */
export function getMonthlyConsistency(
  activeDates: Iterable<string>,
  today: string,
  months: number
): MonthlyConsistency[] {
  const active = new Set(activeDates);
  const [todayYear, todayMonth, todayDay] = today.split("-").map(Number) as [number, number, number];
  const result: MonthlyConsistency[] = [];
  for (let back = months - 1; back >= 0; back--) {
    const index = todayYear * 12 + (todayMonth - 1) - back;
    const year = Math.floor(index / 12);
    const month = (index % 12) + 1;
    const key = `${year}-${String(month).padStart(2, "0")}`;
    const isCurrent = back === 0;
    const elapsedDays = isCurrent ? todayDay : daysInMonth(year, month);
    let activeDays = 0;
    for (let day = 1; day <= elapsedDays; day++) {
      if (active.has(`${key}-${String(day).padStart(2, "0")}`)) activeDays++;
    }
    result.push({ month: key, activeDays, elapsedDays, percent: getPercent(activeDays, elapsedDays) });
  }
  return result;
}

/** Rounded percentage of `done` out of `total`, 0 when total is 0, capped to 0-100. */
export function getPercent(done: number, total: number): number {
  if (total <= 0 || done <= 0) return 0;
  return Math.min(100, Math.round((done / total) * 100));
}

export interface DistributionSlice {
  key: string;
  count: number;
  percent: number;
}

/**
 * Share of each key in the total. Zero and negative counts are dropped, the rest
 * are sorted by count (ties by key). Percentages are rounded and may not sum to exactly 100.
 */
export function getDistribution(counts: Record<string, number>): DistributionSlice[] {
  const entries = Object.entries(counts).filter(([, count]) => count > 0);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  return entries
    .map(([key, count]) => ({ key, count, percent: getPercent(count, total) }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

/**
 * Whole days from `today` to `targetDate`: positive in the future, 0 today,
 * negative once the date has passed. Null when there is no valid target date.
 */
export function getCountdownDays(targetDate: string | null | undefined, today: string): number | null {
  if (!targetDate || !/^\d{4}-\d{2}-\d{2}/.test(targetDate)) return null;
  const target = Date.parse(`${targetDate.slice(0, 10)}T00:00:00Z`);
  const now = Date.parse(`${today}T00:00:00Z`);
  if (Number.isNaN(target) || Number.isNaN(now)) return null;
  return Math.round((target - now) / 86_400_000);
}

export interface RecentItem {
  /** Unique key, used to drop duplicates (e.g. "bookmark:dsa_question:q-1"). */
  key: string;
  title: string;
  subtitle: string;
  href: string;
  /** ISO timestamp of the last interaction. */
  at: string;
}

/** Newest first, one entry per key (the newest wins), capped at `limit`. */
export function mergeRecentItems(items: RecentItem[], limit: number): RecentItem[] {
  const sorted = [...items].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const seen = new Set<string>();
  const result: RecentItem[] = [];
  for (const item of sorted) {
    if (seen.has(item.key)) continue;
    seen.add(item.key);
    result.push(item);
    if (result.length >= limit) break;
  }
  return result;
}

export interface TopicLike {
  id: string;
  title: string;
}

export interface RoadmapLike {
  id: string;
  slug: string;
  title: string;
  topics: TopicLike[];
}

export interface NextTopic {
  roadmapId: string;
  roadmapSlug: string;
  roadmapTitle: string;
  topicId: string;
  topicTitle: string;
}

/**
 * First not-yet-completed topic of the roadmap the user touched last.
 * `completedAt` rows are (roadmapId, topicId, ISO time). Returns null when the user
 * has no progress yet, or when that roadmap is fully complete and no other started roadmap has work left.
 */
export function getNextRoadmapTopic(
  roadmaps: RoadmapLike[],
  completed: { roadmapId: string; topicId: string; at: string }[]
): NextTopic | null {
  const lastByRoadmap = new Map<string, number>();
  const doneByRoadmap = new Map<string, Set<string>>();
  for (const row of completed) {
    const time = Date.parse(row.at);
    lastByRoadmap.set(row.roadmapId, Math.max(lastByRoadmap.get(row.roadmapId) ?? 0, time));
    const set = doneByRoadmap.get(row.roadmapId) ?? new Set<string>();
    set.add(row.topicId);
    doneByRoadmap.set(row.roadmapId, set);
  }
  const started = roadmaps
    .filter(r => lastByRoadmap.has(r.id))
    .sort((a, b) => (lastByRoadmap.get(b.id) ?? 0) - (lastByRoadmap.get(a.id) ?? 0));
  for (const roadmap of started) {
    const done = doneByRoadmap.get(roadmap.id) ?? new Set<string>();
    const next = roadmap.topics.find(t => !done.has(t.id));
    if (next) {
      return {
        roadmapId: roadmap.id,
        roadmapSlug: roadmap.slug,
        roadmapTitle: roadmap.title,
        topicId: next.id,
        topicTitle: next.title
      };
    }
  }
  return null;
}

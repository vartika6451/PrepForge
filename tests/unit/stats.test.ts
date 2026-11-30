import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeStreaks,
  getCountdownDays,
  getDistribution,
  getLastDates,
  getMonthlyConsistency,
  getNextRoadmapTopic,
  getPercent,
  mergeRecentItems
} from "../../src/lib/stats.ts";

test("streak is zero without activity", () => {
  assert.deepEqual(computeStreaks([], "2026-03-10"), { current: 0, longest: 0 });
});

test("current streak counts back from today", () => {
  const dates = ["2026-03-08", "2026-03-09", "2026-03-10"];
  assert.deepEqual(computeStreaks(dates, "2026-03-10"), { current: 3, longest: 3 });
});

test("current streak survives a day with no activity yet", () => {
  assert.equal(computeStreaks(["2026-03-08", "2026-03-09"], "2026-03-10").current, 2);
});

test("current streak resets after a missed day, longest is kept", () => {
  const dates = ["2026-03-01", "2026-03-02", "2026-03-03", "2026-03-04", "2026-03-09"];
  assert.deepEqual(computeStreaks(dates, "2026-03-10"), { current: 1, longest: 4 });
  assert.deepEqual(computeStreaks(dates, "2026-03-12"), { current: 0, longest: 4 });
});

test("streak crosses month and year boundaries and ignores duplicates", () => {
  const dates = ["2025-12-30", "2025-12-31", "2026-01-01", "2026-01-01"];
  assert.deepEqual(computeStreaks(dates, "2026-01-01"), { current: 3, longest: 3 });
});

test("getLastDates returns oldest first", () => {
  assert.deepEqual(getLastDates("2026-03-02", 3), ["2026-02-28", "2026-03-01", "2026-03-02"]);
});

test("getPercent handles zero totals and caps at 100", () => {
  assert.equal(getPercent(0, 0), 0);
  assert.equal(getPercent(1, 3), 33);
  assert.equal(getPercent(5, 3), 100);
});

test("monthly consistency uses elapsed days for the current month", () => {
  const dates = ["2026-02-01", "2026-02-28", "2026-03-01", "2026-03-05", "2026-03-10"];
  const result = getMonthlyConsistency(dates, "2026-03-10", 2);
  assert.deepEqual(result, [
    { month: "2026-02", activeDays: 2, elapsedDays: 28, percent: 7 },
    { month: "2026-03", activeDays: 3, elapsedDays: 10, percent: 30 }
  ]);
});

test("monthly consistency spans a year boundary and has no future days", () => {
  const result = getMonthlyConsistency(["2026-03-11"], "2026-01-15", 3);
  assert.deepEqual(result.map(r => r.month), ["2025-11", "2025-12", "2026-01"]);
  assert.equal(result[0]!.elapsedDays, 30);
  assert.equal(result[2]!.elapsedDays, 15);
  assert.ok(result.every(r => r.activeDays === 0 && r.percent === 0));
});

test("distribution drops empty keys and sorts by count", () => {
  const result = getDistribution({ dsa: 3, interview: 1, projects: 0, roadmaps: 0 });
  assert.deepEqual(result, [
    { key: "dsa", count: 3, percent: 75 },
    { key: "interview", count: 1, percent: 25 }
  ]);
  assert.deepEqual(getDistribution({ a: 0 }), []);
});

test("countdown is signed whole days in the user's calendar", () => {
  assert.equal(getCountdownDays("2026-03-20", "2026-03-10"), 10);
  assert.equal(getCountdownDays("2026-03-10", "2026-03-10"), 0);
  assert.equal(getCountdownDays("2026-03-09", "2026-03-10"), -1);
  assert.equal(getCountdownDays("2026-03-20T00:00:00.000Z", "2026-03-10"), 10);
  assert.equal(getCountdownDays(null, "2026-03-10"), null);
  assert.equal(getCountdownDays("not-a-date", "2026-03-10"), null);
});

test("recent items are newest first with duplicates collapsed", () => {
  const item = (key: string, at: string) => ({ key, title: key, subtitle: "", href: "/", at });
  const result = mergeRecentItems(
    [item("a", "2026-03-01T10:00:00Z"), item("b", "2026-03-03T10:00:00Z"), item("a", "2026-03-04T10:00:00Z"), item("c", "2026-03-02T10:00:00Z")],
    2
  );
  assert.deepEqual(result.map(r => r.key), ["a", "b"]);
  assert.equal(result[0]!.at, "2026-03-04T10:00:00Z");
});

test("next roadmap topic follows the most recently touched roadmap", () => {
  const roadmaps = [
    { id: "r1", slug: "one", title: "One", topics: [{ id: "a", title: "A" }, { id: "b", title: "B" }] },
    { id: "r2", slug: "two", title: "Two", topics: [{ id: "x", title: "X" }, { id: "y", title: "Y" }] }
  ];
  const next = getNextRoadmapTopic(roadmaps, [
    { roadmapId: "r1", topicId: "a", at: "2026-03-01T00:00:00Z" },
    { roadmapId: "r2", topicId: "y", at: "2026-03-02T00:00:00Z" }
  ]);
  assert.equal(next?.roadmapId, "r2");
  assert.equal(next?.topicId, "x");
  assert.equal(getNextRoadmapTopic(roadmaps, []), null);
  // A finished roadmap falls back to another started one.
  const fallback = getNextRoadmapTopic(roadmaps, [
    { roadmapId: "r1", topicId: "a", at: "2026-03-01T00:00:00Z" },
    { roadmapId: "r2", topicId: "x", at: "2026-03-03T00:00:00Z" },
    { roadmapId: "r2", topicId: "y", at: "2026-03-03T00:00:00Z" }
  ]);
  assert.equal(fallback?.topicId, "b");
});

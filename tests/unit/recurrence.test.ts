import { test, describe } from "node:test";
import assert from "node:assert/strict";

import {
  expandRecurrence,
  expandTasksInRange,
  getDayStatus,
  getRepeatDay,
  isRecurring,
  isTaskMissed
} from "../../src/lib/recurrence.ts";

describe("recurrence", () => {
  test("getRepeatDay maps dates to weekdays", () => {
    assert.equal(getRepeatDay("2025-01-05"), "sun");
    assert.equal(getRepeatDay("2025-01-06"), "mon");
    assert.equal(getRepeatDay("2024-02-29"), "thu");
  });

  test("weekly repeat yields matching weekdays from the anchor on", () => {
    // 2025-01-06 is a Monday
    const dates = expandRecurrence("2025-01-06", ["mon", "wed"], "2025-01-01", "2025-01-19");
    assert.deepEqual(dates, ["2025-01-06", "2025-01-08", "2025-01-13", "2025-01-15"]);
  });

  test("nothing occurs before the anchor date", () => {
    const dates = expandRecurrence("2025-01-10", ["mon", "fri"], "2025-01-01", "2025-01-12");
    assert.deepEqual(dates, ["2025-01-10"]);
  });

  test("anchor is included even when its weekday is not listed", () => {
    const dates = expandRecurrence("2025-01-07", ["fri"], "2025-01-01", "2025-01-12");
    assert.deepEqual(dates, ["2025-01-07", "2025-01-10"]);
  });

  test("no repeat days or invalid days means a single occurrence", () => {
    assert.deepEqual(expandRecurrence("2025-01-07", null, "2025-01-01", "2025-01-31"), ["2025-01-07"]);
    assert.deepEqual(expandRecurrence("2025-01-07", ["xyz"], "2025-01-01", "2025-01-31"), ["2025-01-07"]);
    assert.deepEqual(expandRecurrence("2025-02-07", [], "2025-01-01", "2025-01-31"), []);
  });

  test("empty and inverted ranges return nothing", () => {
    assert.deepEqual(expandRecurrence("2025-01-01", ["mon"], "2025-02-01", "2025-01-01"), []);
  });

  test("works across month and year boundaries", () => {
    const dates = expandRecurrence("2024-12-30", ["tue", "thu"], "2024-12-30", "2025-01-03");
    assert.deepEqual(dates, ["2024-12-30", "2024-12-31", "2025-01-02"]);
  });

  test("isRecurring requires at least one valid weekday", () => {
    assert.equal(isRecurring(["mon"]), true);
    assert.equal(isRecurring([]), false);
    assert.equal(isRecurring(null), false);
    assert.equal(isRecurring(["nope"]), false);
  });

  test("expandTasksInRange applies completion per occurrence", () => {
    const tasks = [{ id: "t1", dueDate: "2025-01-06", repeatDays: ["mon"], isCompleted: true }];
    const occ = expandTasksInRange(tasks, { t1: ["2025-01-13"] }, "2025-01-06", "2025-01-20");
    assert.deepEqual(
      occ.map(o => [o.date, o.isAnchor, o.isCompleted]),
      [
        ["2025-01-06", true, true],
        ["2025-01-13", false, true],
        ["2025-01-20", false, false]
      ]
    );
  });

  test("non-recurring tasks expand to their own date only", () => {
    const tasks = [{ id: "t2", dueDate: "2025-01-08", repeatDays: null, isCompleted: false }];
    const occ = expandTasksInRange(tasks, {}, "2025-01-01", "2025-01-31");
    assert.equal(occ.length, 1);
    assert.equal(occ[0]!.isRecurring, false);
  });
});

describe("missed tasks", () => {
  test("past incomplete tasks are missed", () => {
    assert.equal(isTaskMissed("2025-01-05", false, "2025-01-06"), true);
  });

  test("today, future and completed tasks are not missed", () => {
    assert.equal(isTaskMissed("2025-01-06", false, "2025-01-06"), false);
    assert.equal(isTaskMissed("2025-01-07", false, "2025-01-06"), false);
    assert.equal(isTaskMissed("2025-01-01", true, "2025-01-06"), false);
  });

  test("day status", () => {
    assert.equal(getDayStatus(0, 0, "2025-01-01", "2025-01-06"), "rest");
    assert.equal(getDayStatus(3, 3, "2025-01-01", "2025-01-06"), "completed");
    assert.equal(getDayStatus(3, 1, "2025-01-01", "2025-01-06"), "partial");
    assert.equal(getDayStatus(3, 0, "2025-01-01", "2025-01-06"), "missed");
    assert.equal(getDayStatus(3, 0, "2025-01-06", "2025-01-06"), "future");
    assert.equal(getDayStatus(3, 0, "2025-01-09", "2025-01-06"), "future");
  });
});

import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { getViewRange, listDates, shiftAnchor, startOfWeek } from "../../src/lib/calendar-range.ts";

describe("calendar range", () => {
  test("startOfWeek returns the Sunday on or before", () => {
    assert.equal(startOfWeek("2025-01-08"), "2025-01-05");
    assert.equal(startOfWeek("2025-01-05"), "2025-01-05");
  });

  test("week view spans Sunday to Saturday", () => {
    assert.deepEqual(getViewRange("2025-01-08", "week"), { startDate: "2025-01-05", endDate: "2025-01-11" });
  });

  test("month view is padded to whole weeks", () => {
    // Jan 2025 starts Wednesday and ends Friday
    assert.deepEqual(getViewRange("2025-01-15", "month"), { startDate: "2024-12-29", endDate: "2025-02-01" });
    assert.equal(listDates("2024-12-29", "2025-02-01").length % 7, 0);
  });

  test("day view is a single date", () => {
    assert.deepEqual(getViewRange("2025-01-08", "day"), { startDate: "2025-01-08", endDate: "2025-01-08" });
  });

  test("shiftAnchor moves by period and clamps months", () => {
    assert.equal(shiftAnchor("2025-01-31", "month", 1), "2025-02-28");
    assert.equal(shiftAnchor("2025-03-31", "month", -1), "2025-02-28");
    assert.equal(shiftAnchor("2025-01-01", "month", -1), "2024-12-01");
    assert.equal(shiftAnchor("2025-01-01", "week", -1), "2024-12-25");
    assert.equal(shiftAnchor("2025-02-28", "day", 1), "2025-03-01");
  });
});

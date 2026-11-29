import { test } from "node:test";
import assert from "node:assert/strict";
import { toLocalDateString } from "../../src/lib/dates.ts";

test("formats the local calendar day with zero padding", () => {
  assert.equal(toLocalDateString(new Date(2026, 0, 5, 0, 30)), "2026-01-05");
  assert.equal(toLocalDateString(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
});

test("uses the local day, not the UTC day", () => {
  // 00:30 local time. In any timezone east of UTC, toISOString() would
  // return the previous day here; the helper must not.
  const justAfterMidnight = new Date(2026, 10, 29, 0, 30);
  assert.equal(toLocalDateString(justAfterMidnight), "2026-11-29");
});

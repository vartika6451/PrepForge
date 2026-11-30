import { test } from "node:test";
import assert from "node:assert/strict";
import { addDaysToDateString, getTodayInTimeZone, isValidTimeZone } from "../../src/lib/time.ts";

test("validates IANA timezone names", () => {
  assert.equal(isValidTimeZone("Asia/Kolkata"), true);
  assert.equal(isValidTimeZone("UTC"), true);
  assert.equal(isValidTimeZone("Mars/Olympus"), false);
  assert.equal(isValidTimeZone(""), false);
  assert.equal(isValidTimeZone(undefined), false);
  assert.equal(isValidTimeZone(42), false);
});

test("returns the local day for the timezone, not the UTC day", () => {
  const instant = new Date("2026-03-10T20:00:00Z");
  assert.equal(getTodayInTimeZone("UTC", instant), "2026-03-10");
  assert.equal(getTodayInTimeZone("Asia/Kolkata", instant), "2026-03-11");
  assert.equal(getTodayInTimeZone("America/Los_Angeles", instant), "2026-03-10");
  const early = new Date("2026-03-10T02:00:00Z");
  assert.equal(getTodayInTimeZone("America/Los_Angeles", early), "2026-03-09");
});

test("falls back to UTC for missing or invalid timezones", () => {
  const instant = new Date("2026-03-10T23:30:00Z");
  assert.equal(getTodayInTimeZone(null, instant), "2026-03-10");
  assert.equal(getTodayInTimeZone("nope", instant), "2026-03-10");
});

test("adds days across month and year boundaries", () => {
  assert.equal(addDaysToDateString("2026-12-31", 1), "2027-01-01");
  assert.equal(addDaysToDateString("2026-03-01", -1), "2026-02-28");
});

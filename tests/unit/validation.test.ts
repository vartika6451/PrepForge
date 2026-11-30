import { test } from "node:test";
import assert from "node:assert/strict";
import { TASK_CATEGORIES, TASK_CATEGORY_LABELS } from "../../src/lib/task-categories.ts";

test("task categories include the platform module categories", () => {
  for (const c of ["interview", "project", "mock_interview", "learning"]) {
    assert.ok((TASK_CATEGORIES as readonly string[]).includes(c), c);
  }
});

test("every task category has a label and there are no duplicates", () => {
  assert.equal(new Set(TASK_CATEGORIES).size, TASK_CATEGORIES.length);
  for (const c of TASK_CATEGORIES) assert.ok(TASK_CATEGORY_LABELS[c], c);
});

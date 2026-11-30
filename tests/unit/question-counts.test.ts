import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { countUniqueQuestions } from "../../src/lib/data/counts.ts";
import { DSA_QUESTIONS } from "../../src/data/questions.ts";
import { PATTERNS } from "../../src/data/patterns.ts";

describe("countUniqueQuestions", () => {
  test("counts a question once even when it appears several times", () => {
    assert.equal(countUniqueQuestions([{ id: "a" }, { id: "b" }, { id: "a" }]), 2);
  });

  test("returns 0 for an empty list", () => {
    assert.equal(countUniqueQuestions([]), 0);
  });

  test("catalogue total never exceeds the sum of per-pattern counts", () => {
    const perPatternSum = PATTERNS.reduce(
      (sum, p) => sum + DSA_QUESTIONS.filter(q => q.patternSlugs.includes(p.slug)).length,
      0
    );
    const unique = countUniqueQuestions(DSA_QUESTIONS);
    assert.ok(unique > 0);
    assert.ok(unique <= perPatternSum);
  });
});

import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { PATTERNS, LEGACY_PATTERN_SLUGS, resolvePatternSlug } from "../../src/data/patterns.ts";
import { DSA_QUESTIONS } from "../../src/data/questions.ts";

const BRIEF_CATEGORIES = [
  "Arrays and Strings",
  "Sliding Window",
  "Two Pointers",
  "Prefix Sum",
  "Hashing",
  "Binary Search",
  "Matrices",
  "Bit Manipulation",
  "Recursion",
  "Backtracking",
  "Linked Lists",
  "Stacks",
  "Queues",
  "Monotonic Stack",
  "Trees",
  "Binary Search Trees",
  "Heaps and Priority Queues",
  "Graphs",
  "Dynamic Programming",
  "Greedy Algorithms",
  "Tries",
  "Disjoint Set Union"
];

// Slugs used before the 22-category restructure. All must keep resolving.
const LEGACY_SLUGS = [
  "arrays-and-hashing",
  "two-pointers",
  "sliding-window",
  "fast-and-slow-pointers",
  "binary-search",
  "linked-lists",
  "stacks-and-queues",
  "intervals",
  "trees-and-bst",
  "graphs-and-traversal",
  "heaps-and-priority-queues",
  "backtracking",
  "greedy-algorithms",
  "dynamic-programming",
  "tries",
  "bit-manipulation",
  "union-find",
  "topological-sorting"
];

describe("patterns", () => {
  test("all 22 brief categories are present", () => {
    const names = PATTERNS.map(p => p.name);
    assert.equal(PATTERNS.length, 22);
    for (const name of BRIEF_CATEGORIES) {
      assert.ok(names.includes(name), `missing category ${name}`);
    }
  });

  test("ids, slugs and sort orders are unique", () => {
    assert.equal(new Set(PATTERNS.map(p => p.id)).size, PATTERNS.length);
    assert.equal(new Set(PATTERNS.map(p => p.slug)).size, PATTERNS.length);
    assert.equal(new Set(PATTERNS.map(p => p.sortOrder)).size, PATTERNS.length);
  });

  test("every pattern has the required content fields", () => {
    for (const p of PATTERNS) {
      assert.ok(p.description.length > 20, `${p.slug} description`);
      assert.ok(p.recognitionHints.length > 0, `${p.slug} recognitionHints`);
      assert.ok(p.whenToUse.length > 0, `${p.slug} whenToUse`);
      assert.ok(p.importantConcepts.length > 0, `${p.slug} importantConcepts`);
    }
  });

  test("every pattern has at least one curated question", () => {
    for (const p of PATTERNS) {
      const count = DSA_QUESTIONS.filter(q => q.patternSlugs.includes(p.slug)).length;
      assert.ok(count >= 3, `${p.slug} has only ${count} questions`);
    }
  });
});

describe("legacy slugs", () => {
  test("every legacy slug resolves to an existing pattern", () => {
    const slugs = new Set(PATTERNS.map(p => p.slug));
    for (const legacy of LEGACY_SLUGS) {
      const resolved = resolvePatternSlug(legacy);
      assert.ok(resolved && slugs.has(resolved), `${legacy} did not resolve`);
    }
  });

  test("current slugs resolve to themselves", () => {
    for (const p of PATTERNS) assert.equal(resolvePatternSlug(p.slug), p.slug);
  });

  test("unknown and prototype-chain slugs do not resolve", () => {
    assert.equal(resolvePatternSlug("does-not-exist"), undefined);
    assert.equal(resolvePatternSlug("constructor"), undefined);
    assert.equal(resolvePatternSlug("__proto__"), undefined);
  });

  test("legacy map never shadows a current slug", () => {
    const slugs = new Set(PATTERNS.map(p => p.slug));
    for (const legacy of Object.keys(LEGACY_PATTERN_SLUGS)) {
      assert.ok(!slugs.has(legacy), `${legacy} is both legacy and current`);
    }
  });

  test("merged legacy patterns map to documented homes", () => {
    assert.equal(resolvePatternSlug("fast-and-slow-pointers"), "two-pointers");
    assert.equal(resolvePatternSlug("intervals"), "arrays-and-strings");
    assert.equal(resolvePatternSlug("topological-sorting"), "graphs");
  });
});

describe("questions", () => {
  test("ids, slugs and URLs are unique", () => {
    assert.equal(new Set(DSA_QUESTIONS.map(q => q.id)).size, DSA_QUESTIONS.length);
    assert.equal(new Set(DSA_QUESTIONS.map(q => q.slug)).size, DSA_QUESTIONS.length);
    assert.equal(new Set(DSA_QUESTIONS.map(q => q.externalUrl)).size, DSA_QUESTIONS.length);
  });

  test("ids from the original q-1..q-69 set are retained", () => {
    const ids = new Set(DSA_QUESTIONS.map(q => q.id));
    for (let i = 1; i <= 69; i++) assert.ok(ids.has(`q-${i}`), `q-${i} missing`);
  });

  test("every patternSlug refers to an existing pattern", () => {
    const slugs = new Set(PATTERNS.map(p => p.slug));
    for (const q of DSA_QUESTIONS) {
      assert.ok(q.patternSlugs.length > 0, `${q.id} has no pattern`);
      for (const s of q.patternSlugs) assert.ok(slugs.has(s), `${q.id} uses unknown pattern ${s}`);
    }
  });

  test("external URLs are well-formed https links", () => {
    for (const q of DSA_QUESTIONS) {
      const url = new URL(q.externalUrl);
      assert.equal(url.protocol, "https:", q.id);
      assert.ok(url.hostname.length > 0, q.id);
      if (q.platform === "LeetCode") {
        assert.equal(url.hostname, "leetcode.com", q.id);
        assert.equal(url.pathname, `/problems/${q.slug}/`, `${q.id} URL does not match slug`);
      }
    }
  });

  test("difficulty, notes and titles are filled in", () => {
    for (const q of DSA_QUESTIONS) {
      assert.ok(["Easy", "Medium", "Hard"].includes(q.difficulty), q.id);
      assert.ok(q.title.trim().length > 0, q.id);
      assert.ok(q.editorialNote.trim().length > 0, q.id);
    }
  });
});

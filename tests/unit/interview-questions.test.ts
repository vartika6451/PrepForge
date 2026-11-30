import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { INTERVIEW_QUESTIONS } from "../../src/data/interview-questions.ts";
import {
  INTERVIEW_CATEGORIES,
  getInterviewCategorySlug
} from "../../src/data/interview-categories.ts";
import {
  filterInterviewQuestions,
  getCategoryProgress
} from "../../src/lib/interview-progress.ts";

const BRIEF = [
  "Java", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express", "Python", "FastAPI",
  "SQL", "DBMS", "Operating Systems", "Computer Networks", "OOP", "System Design", "REST APIs",
  "Authentication", "HR Questions"
];

describe("interview question data", () => {
  test("ids and slugs are unique and ids use the iq- scheme", () => {
    const ids = INTERVIEW_QUESTIONS.map(q => q.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.every(id => id.startsWith("iq-")));
    const keys = INTERVIEW_QUESTIONS.map(q => `${q.technologySlug}/${q.slug}`);
    assert.equal(new Set(keys).size, keys.length);
  });

  test("existing ids are preserved", () => {
    const ids = new Set(INTERVIEW_QUESTIONS.map(q => q.id));
    for (const id of ["iq-js-1", "iq-js-5", "iq-node-3", "iq-react-2", "iq-next-1", "iq-pg-1", "iq-sys-1"]) {
      assert.ok(ids.has(id), id);
    }
  });

  test("all 18 categories exist and each has at least 4 questions", () => {
    assert.deepEqual(INTERVIEW_CATEGORIES.map(c => c.name).sort(), [...BRIEF].sort());
    for (const c of INTERVIEW_CATEGORIES) {
      const count = INTERVIEW_QUESTIONS.filter(q => getInterviewCategorySlug(q.technologySlug) === c.slug).length;
      assert.ok(count >= 4, `${c.name} has ${count}`);
    }
  });

  test("every question belongs to a known category", () => {
    const slugs = new Set(INTERVIEW_CATEGORIES.map(c => c.slug));
    for (const q of INTERVIEW_QUESTIONS) {
      assert.ok(slugs.has(getInterviewCategorySlug(q.technologySlug)), q.id);
    }
  });

  test("difficulty is valid and text fields are non-empty", () => {
    for (const q of INTERVIEW_QUESTIONS) {
      assert.ok(["Easy", "Medium", "Hard"].includes(q.difficulty), q.id);
      assert.ok(q.title.trim() && q.topic.trim() && q.slug.trim(), q.id);
      assert.ok(q.explanation.trim().length > 80, q.id);
      assert.ok(q.keyTakeaways.length > 0 && q.keyTakeaways.every(t => t.trim()), q.id);
    }
  });
});

describe("interview progress helpers", () => {
  const states = {
    "iq-js-1": { status: "not_started", isBookmarked: true, revisedCount: 2, lastRevisedAt: null },
    "iq-js-2": { status: "not_started", isBookmarked: false, revisedCount: 0, lastRevisedAt: null }
  };
  const base = { search: "", category: "all", difficulty: "all" } as const;

  test("filters by view", () => {
    const ids = (view: "all" | "unrevised" | "revised" | "bookmarked") =>
      filterInterviewQuestions(INTERVIEW_QUESTIONS, { ...base, view }, states, getInterviewCategorySlug).map(q => q.id);
    assert.deepEqual(ids("revised"), ["iq-js-1"]);
    assert.deepEqual(ids("bookmarked"), ["iq-js-1"]);
    assert.ok(!ids("unrevised").includes("iq-js-1"));
    assert.ok(ids("unrevised").includes("iq-js-2"));
  });

  test("filters by category, difficulty and search; postgresql belongs to sql", () => {
    const sql = filterInterviewQuestions(
      INTERVIEW_QUESTIONS,
      { ...base, category: "sql", view: "all" },
      {},
      getInterviewCategorySlug
    );
    assert.ok(sql.some(q => q.id === "iq-pg-1"));
    const hard = filterInterviewQuestions(INTERVIEW_QUESTIONS, { ...base, difficulty: "hard", view: "all" }, {}, getInterviewCategorySlug);
    assert.ok(hard.length > 0 && hard.every(q => q.difficulty === "Hard"));
    const found = filterInterviewQuestions(INTERVIEW_QUESTIONS, { ...base, search: "closure", view: "all" }, {}, getInterviewCategorySlug);
    assert.ok(found.some(q => q.id === "iq-js-1"));
  });

  test("computes per-category progress", () => {
    const progress = getCategoryProgress(INTERVIEW_QUESTIONS, states, getInterviewCategorySlug);
    assert.equal(progress.javascript.revised, 1);
    assert.equal(progress.javascript.total, 5);
    assert.equal(progress.javascript.percent, 20);
    assert.equal(progress.hr.revised, 0);
  });
});

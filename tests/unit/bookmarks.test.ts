import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { DSA_QUESTIONS } from "../../src/data/questions.ts";
import { CORE_CS_QUESTIONS } from "../../src/data/core-cs.ts";
import { INTERVIEW_QUESTIONS } from "../../src/data/interview-questions.ts";
import { FREE_RESOURCES } from "../../src/data/resources.ts";
import { PROJECTS } from "../../src/data/projects.ts";
import { WEB_DEV_TOPICS } from "../../src/data/web-dev-topics.ts";
import { DEV_ROADMAPS } from "../../src/data/dev-roadmaps.ts";
import {
  BOOKMARK_ITEM_TYPES,
  checkBookmarkInput,
  createBookmarkCatalogue,
  makeRoadmapTopicItemId,
  matchesBookmarkSearch
} from "../../src/lib/bookmarks.ts";

const catalogue = createBookmarkCatalogue({
  dsaQuestions: DSA_QUESTIONS,
  coreCsQuestions: CORE_CS_QUESTIONS,
  interviewQuestions: INTERVIEW_QUESTIONS,
  resources: FREE_RESOURCES,
  projects: PROJECTS,
  topics: WEB_DEV_TOPICS,
  roadmaps: DEV_ROADMAPS
});

describe("bookmark catalogue", () => {
  test("resolves one real item of every type", () => {
    const roadmap = DEV_ROADMAPS[0]!;
    const samples = {
      dsa_question: DSA_QUESTIONS[0]!.id,
      interview_question: INTERVIEW_QUESTIONS[0]!.id,
      resource: FREE_RESOURCES[0]!.id,
      project: PROJECTS[0]!.id,
      topic: WEB_DEV_TOPICS[0]!.id,
      roadmap_topic: makeRoadmapTopicItemId(roadmap.id, roadmap.topics[0]!.id)
    } as const;
    for (const type of BOOKMARK_ITEM_TYPES) {
      const item = catalogue.resolve(type, samples[type]);
      assert.ok(item, type);
      assert.ok(item.title.length > 0, type);
      assert.ok(item.href.startsWith("/"), type);
    }
  });

  test("core CS questions resolve under dsa_question", () => {
    const item = catalogue.resolve("dsa_question", CORE_CS_QUESTIONS[0]!.id);
    assert.equal(item?.href, "/core-cs");
  });

  test("an id is only valid for its own type", () => {
    assert.equal(catalogue.has("project", FREE_RESOURCES[0]!.id), false);
    assert.equal(catalogue.has("resource", PROJECTS[0]!.id), false);
  });

  test("resources link out to their url and project to its page", () => {
    const res = FREE_RESOURCES[0]!;
    assert.equal(catalogue.resolve("resource", res.id)?.externalUrl, res.url);
    const project = PROJECTS[0]!;
    assert.equal(catalogue.resolve("project", project.id)?.href, `/projects/${project.slug}`);
  });

  test("malformed roadmap topic ids do not resolve", () => {
    const roadmap = DEV_ROADMAPS[0]!;
    assert.equal(catalogue.has("roadmap_topic", roadmap.id), false);
    assert.equal(catalogue.has("roadmap_topic", `${roadmap.id}:nope`), false);
    assert.equal(catalogue.has("roadmap_topic", "nope:html"), false);
  });
});

describe("checkBookmarkInput", () => {
  test("accepts a catalogue item", () => {
    const result = checkBookmarkInput(catalogue, "project", PROJECTS[0]!.id);
    assert.equal(result.ok, true);
  });

  test("rejects unknown type, unknown id, empty and oversized ids", () => {
    assert.equal(checkBookmarkInput(catalogue, "video", "x").ok, false);
    assert.equal(checkBookmarkInput(catalogue, "project", "does-not-exist").ok, false);
    assert.equal(checkBookmarkInput(catalogue, "project", "").ok, false);
    assert.equal(checkBookmarkInput(catalogue, "project", "a".repeat(101)).ok, false);
    assert.equal(checkBookmarkInput(catalogue, "project", 42).ok, false);
  });
});

describe("matchesBookmarkSearch", () => {
  const item = { title: "Two Sum", subtitle: "DSA on LeetCode", note: "use a hash map" };

  test("matches title, subtitle and note case-insensitively", () => {
    assert.equal(matchesBookmarkSearch(item, "two"), true);
    assert.equal(matchesBookmarkSearch(item, "leetcode"), true);
    assert.equal(matchesBookmarkSearch(item, "HASH"), true);
  });

  test("blank search matches everything and misses are false", () => {
    assert.equal(matchesBookmarkSearch(item, "  "), true);
    assert.equal(matchesBookmarkSearch(item, "graph"), false);
    assert.equal(matchesBookmarkSearch({ ...item, note: null }, "hash"), false);
  });
});

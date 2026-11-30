import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  DEV_ROADMAPS,
  DEV_ROADMAP_LEVELS,
  getDevRoadmapBySlug,
  getRoadmapProgressPercent,
  getTopicsByLevel,
  isDevRoadmapTopic
} from "../../src/data/dev-roadmaps.ts";

const BRIEF: Record<string, string[]> = {
  "dr-frontend": ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js"],
  "dr-backend": ["Node.js", "Express.js", "FastAPI", "REST APIs", "Authentication", "Backend architecture"],
  "dr-programming": ["Java", "Python", "C++"],
  "dr-database": ["SQL", "PostgreSQL", "MongoDB", "Database design", "Indexing", "Transactions"],
  "dr-devops": ["Git", "GitHub", "Docker", "CI/CD", "AWS", "Cloud fundamentals"],
  "dr-computer-science": ["OOP", "DBMS", "Operating Systems", "Computer Networks", "System Design"]
};

const projectSource = readFileSync(new URL("../../src/data/projects.ts", import.meta.url), "utf8");
const projectSlugs = new Set([...projectSource.matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map(m => m[1]));

describe("developer roadmaps data", () => {
  test("has the six roadmaps with unique ids and slugs", () => {
    assert.deepEqual(DEV_ROADMAPS.map(r => r.id).sort(), Object.keys(BRIEF).sort());
    assert.equal(new Set(DEV_ROADMAPS.map(r => r.slug)).size, DEV_ROADMAPS.length);
  });

  test("every brief topic is present", () => {
    for (const rm of DEV_ROADMAPS) {
      const titles = rm.topics.map(t => t.title);
      for (const expected of BRIEF[rm.id] ?? []) {
        assert.ok(titles.includes(expected), `${rm.id} is missing topic ${expected}`);
      }
    }
  });

  test("topic, question and assignment ids are unique within a roadmap", () => {
    for (const rm of DEV_ROADMAPS) {
      for (const list of [rm.topics, rm.interviewQuestions, rm.assignments]) {
        const ids = list.map(item => item.id);
        assert.equal(new Set(ids).size, ids.length, `${rm.id} has duplicate ids`);
      }
    }
  });

  test("every roadmap has topics, questions and assignments at all three levels", () => {
    for (const rm of DEV_ROADMAPS) {
      for (const level of DEV_ROADMAP_LEVELS) {
        assert.ok(getTopicsByLevel(rm, level).length >= 2, `${rm.id} needs 2+ ${level} topics`);
        assert.ok(rm.interviewQuestions.some(q => q.level === level), `${rm.id} has no ${level} question`);
        assert.ok(rm.assignments.some(a => a.level === level), `${rm.id} has no ${level} assignment`);
      }
    }
  });

  test("all URLs are https and every topic has a resource", () => {
    for (const rm of DEV_ROADMAPS) {
      assert.ok(rm.docsUrl.startsWith("https://"), `${rm.id} docsUrl`);
      for (const topic of rm.topics) {
        assert.ok(topic.resources.length > 0, `${rm.id}/${topic.id} has no resources`);
        for (const res of [...topic.resources, ...rm.paidCourses]) {
          assert.ok(res.url.startsWith("https://"), `${res.url} must be https`);
          assert.doesNotThrow(() => new URL(res.url));
        }
      }
    }
  });

  test("paid resources are labelled Paid and free ones Free", () => {
    for (const rm of DEV_ROADMAPS) {
      for (const res of rm.paidCourses) assert.equal(res.pricing, "Paid");
      for (const topic of rm.topics) {
        for (const res of topic.resources) assert.equal(res.pricing, "Free");
      }
    }
  });

  test("project slugs resolve to existing projects", () => {
    assert.ok(projectSlugs.size > 10);
    for (const rm of DEV_ROADMAPS) {
      assert.ok(rm.projectSlugs.length > 0);
      for (const slug of rm.projectSlugs) assert.ok(projectSlugs.has(slug), `${rm.id}: unknown project ${slug}`);
    }
  });

  test("slugs do not collide with the legacy career track slugs", () => {
    const legacy = [...readFileSync(new URL("../../src/data/roadmaps.ts", import.meta.url), "utf8").matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map(m => m[1]);
    for (const rm of DEV_ROADMAPS) assert.ok(!legacy.includes(rm.slug));
  });
});

describe("roadmap progress helpers", () => {
  const frontend = getDevRoadmapBySlug("frontend")!;

  test("validates topic ids against the catalogue", () => {
    assert.equal(isDevRoadmapTopic("dr-frontend", "react"), true);
    assert.equal(isDevRoadmapTopic("dr-frontend", "docker"), false);
    assert.equal(isDevRoadmapTopic("dr-unknown", "react"), false);
  });

  test("computes percent complete and ignores unknown ids", () => {
    assert.equal(getRoadmapProgressPercent(frontend, []), 0);
    assert.equal(getRoadmapProgressPercent(frontend, ["html", "css", "not-a-topic"]), Math.round((2 / frontend.topics.length) * 100));
    assert.equal(getRoadmapProgressPercent(frontend, frontend.topics.map(t => t.id)), 100);
  });
});

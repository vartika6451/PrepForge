import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { PROJECTS, getProjectMilestoneIds, isProjectMilestone } from "../../src/data/projects.ts";
import { PROJECT_LAB_CATEGORIES } from "../../src/data/project-lab-categories.ts";
import { getMilestonePercent, getStatusAfterMilestoneChange } from "../../src/lib/project-progress.ts";

describe("project lab data", () => {
  test("project ids and slugs are unique", () => {
    assert.equal(new Set(PROJECTS.map(p => p.id)).size, PROJECTS.length);
    assert.equal(new Set(PROJECTS.map(p => p.slug)).size, PROJECTS.length);
  });

  test("existing slugs are preserved", () => {
    const slugs = PROJECTS.map(p => p.slug);
    for (const slug of [
      "custom-kanban-board-engine",
      "browser-audio-visualizer-dsp",
      "type-safe-rest-client-generator",
      "design-system-component-library",
      "headless-documentation-engine",
      "realtime-log-aggregator-cli",
      "scalable-rest-api-with-jwt-rbac",
      "multi-tenant-ecommerce-inventory-db",
      "collaborative-markdown-workspace",
      "retrieval-augmented-code-assistant",
      "custom-git-implementation-in-ts",
      "distributed-job-queue-dashboard",
      "interactive-form-builder-engine",
      "developer-portfolio-cms-platform",
      "ai-prompt-evaluator-playground",
      "url-shortener-analytics-service"
    ]) {
      assert.ok(slugs.includes(slug), slug);
    }
  });

  test("all seven categories have at least one project and no project uses another", () => {
    assert.deepEqual([...PROJECT_LAB_CATEGORIES], ["Frontend", "Backend", "Full-stack", "Database", "Cloud", "Developer tools", "SaaS"]);
    for (const category of PROJECT_LAB_CATEGORIES) {
      assert.ok(PROJECTS.some(p => p.labCategory === category), category);
    }
    for (const project of PROJECTS) {
      assert.ok((PROJECT_LAB_CATEGORIES as readonly string[]).includes(project.labCategory), project.slug);
    }
  });

  test("every project has the required content", () => {
    for (const p of PROJECTS) {
      assert.ok(p.title && p.description && p.problemSolved && p.expectedOutcome, p.slug);
      assert.ok(["Beginner", "Intermediate", "Advanced"].includes(p.difficulty), p.slug);
      assert.ok(p.techStack.length > 0, `${p.slug} techStack`);
      assert.ok(p.coreFeatures.length >= 3, `${p.slug} coreFeatures`);
      assert.ok(p.stretchGoals.length > 0, `${p.slug} advanced features`);
      assert.ok(p.skillsLearned.length > 0, `${p.slug} learning objectives`);
      assert.ok(p.milestones.length >= 3, `${p.slug} milestones`);
      assert.ok(p.deploymentChecklist.length > 0, `${p.slug} deployment checklist`);
      for (const item of p.deploymentChecklist) assert.ok(item.trim().length > 0, p.slug);
      for (const m of p.milestones) assert.ok(m.tasks.length > 0, `${p.slug} ${m.id}`);
    }
  });

  test("milestone ids are unique and derived from the slug", () => {
    const all = PROJECTS.flatMap(p => p.milestones.map(m => m.id));
    assert.equal(new Set(all).size, all.length);
    for (const p of PROJECTS) {
      assert.deepEqual(
        p.milestones.map(m => m.id),
        p.milestones.map((_, i) => `${p.slug}-m${i + 1}`)
      );
    }
  });

  test("reference links use https", () => {
    for (const p of PROJECTS) {
      for (const link of p.referenceLinks) {
        assert.ok(link.title.length > 0, p.slug);
        assert.ok(link.url.startsWith("https://"), `${p.slug}: ${link.url}`);
        assert.doesNotThrow(() => new URL(link.url));
      }
    }
  });

  test("milestone lookup helpers", () => {
    const [first] = PROJECTS;
    assert.deepEqual(getProjectMilestoneIds(first.slug), first.milestones.map(m => m.id));
    assert.ok(isProjectMilestone(first.slug, `${first.slug}-m1`));
    assert.equal(isProjectMilestone(first.slug, "nope"), false);
    assert.deepEqual(getProjectMilestoneIds("missing"), []);
  });
});

describe("project progress helpers", () => {
  test("getMilestonePercent ignores unknown ids and handles empty lists", () => {
    assert.equal(getMilestonePercent([], ["a"]), 0);
    assert.equal(getMilestonePercent(["a", "b", "c"], ["a", "x"]), 33);
    assert.equal(getMilestonePercent(["a", "b"], ["a", "b"]), 100);
  });

  test("status follows milestone checks", () => {
    assert.equal(getStatusAfterMilestoneChange("saved", 1, 3), "in_progress");
    assert.equal(getStatusAfterMilestoneChange("in_progress", 3, 3), "completed");
    assert.equal(getStatusAfterMilestoneChange("completed", 2, 3), "in_progress");
    assert.equal(getStatusAfterMilestoneChange("saved", 0, 3), "saved");
    assert.equal(getStatusAfterMilestoneChange(null, 0, 3), "saved");
    assert.equal(getStatusAfterMilestoneChange("in_progress", 0, 3), "in_progress");
  });
});

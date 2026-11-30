import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { usesSlimFooter } from "../../src/lib/auth/routes.ts";

describe("usesSlimFooter", () => {
  test("is true on signed-in app routes", () => {
    for (const path of [
      "/dashboard",
      "/calendar",
      "/planner",
      "/analytics",
      "/revisions",
      "/bookmarks",
      "/settings",
      "/onboarding",
      "/settings/security"
    ]) {
      assert.equal(usesSlimFooter(path), true, path);
    }
  });

  test("is false on public pages", () => {
    for (const path of ["/", "/dsa-patterns", "/roadmaps/frontend", "/login", "/dashboards"]) {
      assert.equal(usesSlimFooter(path), false, path);
    }
  });
});

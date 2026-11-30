import { test, describe } from "node:test";
import assert from "node:assert/strict";

import {
  PRIMARY_NAV_SIGNED_IN,
  PRIMARY_NAV_SIGNED_OUT,
  SECONDARY_NAV_SIGNED_IN,
  SECONDARY_NAV_SIGNED_OUT,
  isNavActive
} from "../../src/lib/navigation.ts";

describe("isNavActive", () => {
  test("matches the exact path and nested paths", () => {
    assert.equal(isNavActive("/roadmaps", "/roadmaps"), true);
    assert.equal(isNavActive("/roadmaps/frontend", "/roadmaps"), true);
  });

  test("does not match by bare prefix", () => {
    assert.equal(isNavActive("/profiles", "/profile"), false);
    assert.equal(isNavActive("/dashboards", "/dashboard"), false);
  });

  test("root only matches exactly", () => {
    assert.equal(isNavActive("/", "/"), true);
    assert.equal(isNavActive("/dashboard", "/"), false);
  });

  test("Profile is active on the settings page", () => {
    assert.equal(isNavActive("/settings", "/profile"), true);
    assert.equal(isNavActive("/settings/security", "/profile"), true);
    assert.equal(isNavActive("/settings-public", "/profile"), false);
  });
});

describe("navigation config", () => {
  test("signed-in primary nav has the 8 required labels in order", () => {
    assert.deepEqual(
      PRIMARY_NAV_SIGNED_IN.map(i => i.label),
      [
        "Dashboard",
        "DSA Patterns",
        "Roadmaps",
        "Interview Prep",
        "Project Lab",
        "Calendar",
        "Bookmarks",
        "Profile"
      ]
    );
  });

  test("hrefs are unique within each audience and never repeat between primary and secondary", () => {
    for (const [primary, secondary] of [
      [PRIMARY_NAV_SIGNED_IN, SECONDARY_NAV_SIGNED_IN],
      [PRIMARY_NAV_SIGNED_OUT, SECONDARY_NAV_SIGNED_OUT]
    ] as const) {
      const hrefs = [...primary, ...secondary].map(i => i.href);
      assert.equal(new Set(hrefs).size, hrefs.length);
    }
  });

  test("every previously linked route stays reachable", () => {
    const signedIn = [...PRIMARY_NAV_SIGNED_IN, ...SECONDARY_NAV_SIGNED_IN].map(i => i.href);
    for (const href of ["/planner", "/analytics", "/revisions", "/core-cs", "/developer", "/calendar"]) {
      assert.ok(signedIn.includes(href), href);
    }
    const signedOut = [...PRIMARY_NAV_SIGNED_OUT, ...SECONDARY_NAV_SIGNED_OUT].map(i => i.href);
    for (const href of ["/dsa-patterns", "/roadmaps", "/interview-questions", "/projects", "/core-cs", "/developer"]) {
      assert.ok(signedOut.includes(href), href);
    }
  });
});

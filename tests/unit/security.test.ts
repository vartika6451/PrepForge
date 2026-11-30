// Unit tests for dependency-free security helpers.
// Run: npm run test:unit   (uses Node's built-in test runner, Node >= 22.18)
import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";

import { isCrossOriginWrite } from "../../src/lib/security/origin.ts";
import { isProtectedPage, isAuthPage } from "../../src/lib/auth/routes.ts";
import { hashResetToken, isWellFormedResetToken } from "../../src/lib/security/tokens.ts";
import { checkRateLimit, __resetRateLimits } from "../../src/lib/security/rate-limit-core.ts";

describe("isCrossOriginWrite (CSRF origin check)", () => {
  test("allows safe methods from any origin", () => {
    for (const method of ["GET", "HEAD", "OPTIONS", "get"]) {
      assert.equal(isCrossOriginWrite(method, "https://evil.example", "prepforge.dev"), false);
    }
  });

  test("allows same-origin writes", () => {
    assert.equal(isCrossOriginWrite("POST", "https://prepforge.dev", "prepforge.dev"), false);
    assert.equal(isCrossOriginWrite("DELETE", "http://localhost:3000", "localhost:3000"), false);
  });

  test("rejects cross-origin writes", () => {
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      assert.equal(isCrossOriginWrite(method, "https://evil.example", "prepforge.dev"), true);
    }
  });

  test("rejects look-alike hosts and port mismatches", () => {
    assert.equal(isCrossOriginWrite("POST", "https://prepforge.dev.evil.example", "prepforge.dev"), true);
    assert.equal(isCrossOriginWrite("POST", "http://localhost:4000", "localhost:3000"), true);
  });

  test("rejects malformed or opaque origins", () => {
    assert.equal(isCrossOriginWrite("POST", "null", "prepforge.dev"), true);
    assert.equal(isCrossOriginWrite("POST", "not a url", "prepforge.dev"), true);
  });

  test("allows writes without an Origin header (SameSite=Lax still applies)", () => {
    assert.equal(isCrossOriginWrite("POST", null, "prepforge.dev"), false);
  });

  test("rejects writes with an Origin but no Host", () => {
    assert.equal(isCrossOriginWrite("POST", "https://prepforge.dev", null), true);
  });
});

describe("protected route matching", () => {
  test("protects private pages and their sub-paths", () => {
    for (const path of ["/dashboard", "/calendar", "/settings", "/planner/week", "/onboarding", "/bookmarks", "/profile"]) {
      assert.equal(isProtectedPage(path), true, path);
    }
  });

  test("does not protect public pages", () => {
    for (const path of ["/", "/dsa-patterns", "/roadmaps/frontend", "/interview-questions", "/login"]) {
      assert.equal(isProtectedPage(path), false, path);
    }
  });

  test("does not match by bare prefix (e.g. /dashboards)", () => {
    assert.equal(isProtectedPage("/dashboards"), false);
    assert.equal(isProtectedPage("/settings-public"), false);
    assert.equal(isProtectedPage("/bookmarks-public"), false);
    assert.equal(isProtectedPage("/profiles"), false);
  });

  test("identifies auth pages", () => {
    assert.equal(isAuthPage("/login"), true);
    assert.equal(isAuthPage("/signup"), true);
    assert.equal(isAuthPage("/forgot-password"), false);
  });
});

describe("password reset tokens", () => {
  test("stores a deterministic SHA-256 digest, never the token itself", () => {
    const token = "a".repeat(64);
    const digest = hashResetToken(token);
    assert.equal(digest.length, 64);
    assert.notEqual(digest, token);
    assert.equal(digest, hashResetToken(token));
  });

  test("accepts only 64-char lowercase hex tokens", () => {
    assert.equal(isWellFormedResetToken("0123456789abcdef".repeat(4)), true);
    assert.equal(isWellFormedResetToken(""), false);
    assert.equal(isWellFormedResetToken("g".repeat(64)), false);
    assert.equal(isWellFormedResetToken("A".repeat(64)), false);
    assert.equal(isWellFormedResetToken("a".repeat(63)), false);
    assert.equal(isWellFormedResetToken("' OR '1'='1"), false);
  });
});

describe("rate limiter", () => {
  beforeEach(() => __resetRateLimits());
  const opts = { name: "login", limit: 3, windowMs: 60_000 };

  test("allows up to the limit, then blocks", () => {
    const now = 1_000_000;
    assert.equal(checkRateLimit("1.2.3.4", opts, now).allowed, true);
    assert.equal(checkRateLimit("1.2.3.4", opts, now).allowed, true);
    assert.equal(checkRateLimit("1.2.3.4", opts, now).allowed, true);
    const blocked = checkRateLimit("1.2.3.4", opts, now + 1000);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.retryAfterSeconds, 59);
  });

  test("keys are isolated per client and per action", () => {
    const now = 1_000_000;
    for (let i = 0; i < 3; i++) checkRateLimit("1.2.3.4", opts, now);
    assert.equal(checkRateLimit("1.2.3.4", opts, now).allowed, false);
    assert.equal(checkRateLimit("5.6.7.8", opts, now).allowed, true);
    assert.equal(checkRateLimit("1.2.3.4", { ...opts, name: "register" }, now).allowed, true);
  });

  test("resets after the window expires", () => {
    const now = 1_000_000;
    for (let i = 0; i < 4; i++) checkRateLimit("1.2.3.4", opts, now);
    assert.equal(checkRateLimit("1.2.3.4", opts, now + 60_000).allowed, true);
  });
});

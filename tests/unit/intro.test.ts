// Unit tests for the one-time intro redirect decision.
import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { isBotUserAgent, shouldRedirectToIntro } from "../../src/lib/intro.ts";

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const base = {
  method: "GET",
  pathname: "/",
  hasIntroCookie: false,
  hasSession: false,
  userAgent: CHROME,
  acceptHeader: "text/html,application/xhtml+xml,*/*;q=0.8"
};

describe("isBotUserAgent", () => {
  test("flags crawlers, previews and empty agents", () => {
    for (const ua of [GOOGLEBOT, "Bingbot", "facebookexternalhit/1.1", "Slackbot-LinkExpanding", "HeadlessChrome", "Chrome-Lighthouse", "", "  ", null, undefined]) {
      assert.equal(isBotUserAgent(ua), true, String(ua));
    }
  });

  test("does not flag a normal browser", () => {
    assert.equal(isBotUserAgent(CHROME), false);
  });
});

describe("shouldRedirectToIntro", () => {
  test("redirects a first-time browser GET /", () => {
    assert.equal(shouldRedirectToIntro(base), true);
  });

  test("does not redirect non-GET requests", () => {
    assert.equal(shouldRedirectToIntro({ ...base, method: "POST" }), false);
  });

  test("does not redirect other paths", () => {
    assert.equal(shouldRedirectToIntro({ ...base, pathname: "/dsa-patterns" }), false);
    assert.equal(shouldRedirectToIntro({ ...base, pathname: "/welcome" }), false);
  });

  test("does not redirect with intro cookie or session", () => {
    assert.equal(shouldRedirectToIntro({ ...base, hasIntroCookie: true }), false);
    assert.equal(shouldRedirectToIntro({ ...base, hasSession: true }), false);
  });

  test("does not redirect bots or empty user agents", () => {
    assert.equal(shouldRedirectToIntro({ ...base, userAgent: GOOGLEBOT }), false);
    assert.equal(shouldRedirectToIntro({ ...base, userAgent: "" }), false);
    assert.equal(shouldRedirectToIntro({ ...base, userAgent: null }), false);
  });

  test("does not redirect non-html Accept headers", () => {
    assert.equal(shouldRedirectToIntro({ ...base, acceptHeader: "application/json" }), false);
    assert.equal(shouldRedirectToIntro({ ...base, acceptHeader: null }), false);
  });
});

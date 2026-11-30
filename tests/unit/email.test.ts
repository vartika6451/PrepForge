import { test } from "node:test";
import assert from "node:assert/strict";
import { readEmailConfig, selectMailerMode } from "../../src/lib/email/config.ts";
import { buildPasswordResetEmail, escapeHtml } from "../../src/lib/email/templates.ts";

test("resend is used only when both variables are set", () => {
  assert.equal(selectMailerMode({ RESEND_API_KEY: "k", EMAIL_FROM: "a@b.c", NODE_ENV: "production" }), "resend");
  assert.equal(selectMailerMode({ RESEND_API_KEY: "k", NODE_ENV: "production" }), "disabled");
  assert.equal(selectMailerMode({ EMAIL_FROM: "a@b.c", NODE_ENV: "development" }), "console");
  assert.equal(selectMailerMode({ RESEND_API_KEY: "  ", EMAIL_FROM: "a@b.c" }), "disabled");
});

test("development without provider logs to console, production is disabled", () => {
  assert.equal(selectMailerMode({ NODE_ENV: "development" }), "console");
  assert.equal(selectMailerMode({ NODE_ENV: "production" }), "disabled");
  assert.equal(selectMailerMode({}), "disabled");
});

test("config values are trimmed", () => {
  assert.deepEqual(readEmailConfig({ RESEND_API_KEY: " k ", EMAIL_FROM: " PrepForge <a@b.c> " }), {
    apiKey: "k",
    from: "PrepForge <a@b.c>"
  });
  assert.equal(readEmailConfig({ RESEND_API_KEY: "k" }), null);
});

test("escapeHtml escapes markup characters", () => {
  assert.equal(escapeHtml(`<a href="x">&'</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;");
});

test("reset email escapes name and url in html but not text", () => {
  const mail = buildPasswordResetEmail({ name: "<script>alert(1)</script>", resetUrl: "https://x.test/r?a=1&b=2" });
  assert.ok(!mail.html.includes("<script>"));
  assert.ok(mail.html.includes("&lt;script&gt;"));
  assert.ok(mail.html.includes("a=1&amp;b=2"));
  assert.ok(mail.text.includes("https://x.test/r?a=1&b=2"));
});

test("reset email falls back to a neutral greeting", () => {
  assert.ok(buildPasswordResetEmail({ name: null, resetUrl: "https://x.test" }).text.startsWith("Hi there,"));
});

#!/usr/bin/env node
// Captures full-page screenshots of the running app for visual review (CI only).
// Usage: BASE_URL=http://localhost:3000 node scripts/screenshots.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const OUT_DIR = "screenshots";
const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 }
};

const PUBLIC_PAGES = [
  ["welcome", "/welcome"],
  ["home", "/"],
  ["dsa-patterns", "/dsa-patterns"],
  ["dsa-pattern-detail", "/dsa-patterns/sliding-window"],
  ["roadmaps", "/roadmaps"],
  ["roadmap-career", "/roadmaps/full-stack-developer-roadmap"],
  ["roadmap-dev", "/roadmaps/frontend"],
  ["projects", "/projects"],
  ["project-detail", "/projects/custom-kanban-board-engine"],
  ["interview-questions", "/interview-questions"],
  ["interview-question-detail", "/interview-questions/javascript/closures-in-javascript"],
  ["developer", "/developer"],
  ["core-cs", "/core-cs"],
  ["login", "/login"],
  ["signup", "/signup"],
  ["forgot-password", "/forgot-password"],
  ["not-found", "/this-page-does-not-exist"]
];

const AUTH_PAGES = [
  ["dashboard", "/dashboard"],
  ["calendar", "/calendar"],
  ["planner", "/planner"],
  ["analytics", "/analytics"],
  ["revisions", "/revisions"],
  ["bookmarks", "/bookmarks"],
  ["settings", "/settings"]
];

const report = [];

function newContext(browser, vpName) {
  return browser.newContext({
    viewport: VIEWPORTS[vpName],
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    isMobile: vpName === "mobile",
    hasTouch: vpName === "mobile"
  });
}

async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
}

async function shoot(page, vpName, name, pathOrNull, beforeShot) {
  const file = `${vpName}-${name}.jpg`;
  const entry = { url: pathOrNull ? BASE_URL + pathOrNull : page.url(), viewport: vpName, status: null, error: null, file: null, consoleErrors: [], failedRequests: [] };
  const onConsole = msg => {
    if (msg.type() === "error") entry.consoleErrors.push(msg.text().slice(0, 300));
  };
  const onPageError = err => entry.consoleErrors.push(`pageerror: ${String(err.message).slice(0, 300)}`);
  const onRequestFailed = req => {
    const errorText = (req.failure() && req.failure().errorText) || null;
    // Requests cancelled by navigation are noise.
    if (errorText && errorText.includes("net::ERR_ABORTED")) return;
    entry.failedRequests.push({
      url: req.url().slice(0, 300),
      method: req.method(),
      resourceType: req.resourceType(),
      failure: errorText
    });
  };
  page.on("console", onConsole);
  page.on("pageerror", onPageError);
  page.on("requestfailed", onRequestFailed);
  try {
    if (pathOrNull) {
      const res = await page.goto(BASE_URL + pathOrNull, { waitUntil: "domcontentloaded", timeout: 30000 });
      entry.status = res ? res.status() : null;
    }
    await settle(page);
    if (beforeShot) await beforeShot();
    entry.finalUrl = page.url();
    const widths = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    }));
    entry.scrollWidth = widths.scrollWidth;
    entry.innerWidth = widths.innerWidth;
    entry.horizontalOverflow = widths.scrollWidth > widths.innerWidth;
    await page.screenshot({ path: `${OUT_DIR}/${file}`, fullPage: true, type: "jpeg", quality: 70 });
    entry.file = file;
  } catch (err) {
    entry.error = String(err && err.message ? err.message : err).slice(0, 500);
  } finally {
    page.off("console", onConsole);
    page.off("pageerror", onPageError);
    page.off("requestfailed", onRequestFailed);
    report.push(entry);
  }
}

async function api(page, method, path, data) {
  const res = await page.request.fetch(BASE_URL + path, {
    method,
    headers: { Origin: BASE_URL, "Content-Type": "application/json" },
    data: data ? JSON.stringify(data) : undefined
  });
  return res.status();
}

function recordApi(vpName, label, status, error) {
  report.push({ url: label, viewport: vpName, status, error: error || null, file: null, consoleErrors: [] });
}

async function runPublic(browser, vpName) {
  const context = await newContext(browser, vpName);
  await context.addCookies([{ name: "prepforge_intro", value: "1", url: BASE_URL }]);
  const page = await context.newPage();
  for (const [name, path] of PUBLIC_PAGES) {
    // Fresh cookie state for /welcome is unaffected by the intro cookie (it is a normal page).
    await shoot(page, vpName, name, path);
  }
  await context.close();
}

async function runAuthed(browser, vpName) {
  const context = await newContext(browser, vpName);
  await context.addCookies([{ name: "prepforge_intro", value: "1", url: BASE_URL }]);
  const page = await context.newPage();
  const email = `shots-${vpName}-${Date.now()}@example.com`;
  const password = "Screenshot1Pass";
  try {
    // Establish the origin before API calls.
    await page.goto(BASE_URL + "/login", { waitUntil: "domcontentloaded" });
    const status = await api(page, "POST", "/api/auth/register", {
      fullName: "Screenshot User",
      email,
      password,
      confirmPassword: password,
      termsAccepted: true
    });
    recordApi(vpName, "POST /api/auth/register", status, status === 200 || status === 201 ? null : "registration failed");
    if (status >= 300) {
      await context.close();
      return;
    }
  } catch (err) {
    recordApi(vpName, "POST /api/auth/register", null, String(err.message).slice(0, 500));
    await context.close();
    return;
  }

  await shoot(page, vpName, "onboarding", "/onboarding");

  const today = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  const plus = n => iso(new Date(today.getTime() + n * 86400000));
  try {
    const s = await api(page, "POST", "/api/onboarding", {
      fullName: "Screenshot User",
      educationLevel: "Undergraduate",
      targetRole: "Software Engineer",
      targetCompanies: ["Google", "Amazon"],
      experienceLevel: "Intermediate",
      targetDate: plus(120),
      dailyStudyHours: 3,
      preferredDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      focusAreas: ["DSA", "System Design"],
      preferredLanguage: "Python"
    });
    recordApi(vpName, "POST /api/onboarding", s);
    const tasks = [
      { title: "Solve two sliding window problems", category: "dsa", priority: "high", estimatedMinutes: 60, dueDate: plus(0) },
      { title: "Build a REST client", category: "development", priority: "medium", estimatedMinutes: 90, dueDate: plus(1) },
      { title: "Review OS scheduling", category: "core_cs", priority: "low", estimatedMinutes: 45, dueDate: plus(3) }
    ];
    for (const t of tasks) {
      recordApi(vpName, `POST /api/tasks (${t.title})`, await api(page, "POST", "/api/tasks", t));
    }
    recordApi(
      vpName,
      "POST /api/questions/q-1/progress",
      await api(page, "POST", "/api/questions/q-1/progress", { status: "solved", scheduleRevision: true, revisionDays: 1 })
    );
    recordApi(vpName, "POST /api/questions/q-2/bookmark", await api(page, "POST", "/api/questions/q-2/bookmark", {}));
  } catch (err) {
    recordApi(vpName, "seed data", null, String(err.message).slice(0, 500));
  }

  for (const [name, path] of AUTH_PAGES) {
    await shoot(page, vpName, name, path);
  }

  const openMenu = testId => async () => {
    await page.locator(`[data-testid="${testId}"]:visible`).first().click({ timeout: 5000 });
    await page.waitForTimeout(500);
  };
  if (vpName === "desktop") {
    await shoot(page, vpName, "user-menu-open", "/dashboard", openMenu("user-menu-button"));
    await shoot(page, vpName, "more-menu-open", "/dashboard", openMenu("more-menu-button"));
  } else {
    await shoot(page, vpName, "mobile-drawer-open", "/dashboard", openMenu("mobile-menu-button"));
  }
  await context.close();
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const vp of Object.keys(VIEWPORTS)) {
      try {
        await runPublic(browser, vp);
      } catch (err) {
        recordApi(vp, "public run", null, String(err.message).slice(0, 500));
      }
      try {
        await runAuthed(browser, vp);
      } catch (err) {
        recordApi(vp, "authed run", null, String(err.message).slice(0, 500));
      }
    }
  } finally {
    await browser.close();
    await writeFile(`${OUT_DIR}/report.json`, JSON.stringify(report, null, 2));
    const failed = report.filter(r => r.error || (typeof r.status === "number" && r.status >= 400 && r.file !== null && r.url.indexOf("not-exist") === -1));
    console.log(`Captured ${report.filter(r => r.file).length} screenshots, ${failed.length} problems`);
    const overflowing = report.filter(r => r.horizontalOverflow);
    console.log(
      overflowing.length
        ? `Horizontal overflow on ${overflowing.length} pages: ${overflowing.map(r => `${r.viewport} ${r.url} (${r.scrollWidth}>${r.innerWidth})`).join(", ")}`
        : "No horizontal overflow detected"
    );
  }
}

main().catch(err => {
  console.error(err);
  process.exit(0);
});

# Changelog

Plain-language list of what changed. Newest first.

## UI enhancement round 1 (branch `prepforge-phase2`)

- Palette: softer warm greys (canvas #E3E0DA, surface #F3F1EC, border #CFCAC2) with the rust accent kept. The mauve header is now a light bar with a bottom border. No pure white surfaces. All text pairs are at least 4.5:1, checked by `tests/unit/contrast.test.ts`, which reads colours from `globals.css`.
- Typography: monospace is limited to code, console and keyboard hints. Labels, numbers, chips and dates use the sans font with tabular numbers.
- Cards: smaller radius and a single light shadow in place of stacked large radii and heavy shadows.
- DSA patterns: grouped by category with compact cards, no "Pattern #NN", lighter filters; progress shows only for signed-in users.
- Dashboard: fixed goal text spacing, readable difficulty labels, compact empty states.
- Screenshot harness: opens the account menu by test id, captures the mobile drawer and desktop More menu, and records failed requests. `DISABLE_HTTPS_UPGRADE=1` (screenshots workflow only) omits the CSP `upgrade-insecure-requests` directive on plain-http localhost.
- Roadmap detail: 20px topic checkbox with a clear checked state, readable Free chips, tighter hero.

## Stage 2: platform modules (branch `prepforge-phase2`)

- Database: migration 0003 adds profile timezone, notification dedupe keys, a unique open revision per question, revision counters, `user_bookmarks`, `user_notes`, `user_roadmap_progress`, `user_project_progress` and `user_project_milestones`. Migration 0004 moves notes left on legacy bookmarks into `user_notes`. Run `npm run db:migrate`, then `npm run db:seed`.
- Timezones: "today" is computed in the user's saved timezone across dashboard, revisions, notifications, planner, calendar and question progress.
- Roadmaps: 6 skill roadmaps (frontend, backend, programming, database, devops-cloud, computer-science) with level tabs, topic completion, assignments and verified reference links. No paid courses are listed.
- Interview prep: 18 categories and 74 questions with revised status and per-category progress.
- Project Lab: 24 projects in 7 categories with save, start, complete, milestones and notes.
- Calendar: month and week views, task editing, recurring tasks (shown in the calendar), missed-task tracking.
- Bookmarks and notes: bookmarks for questions, resources, projects and roadmap topics (API), private notes, and a searchable `/bookmarks` page.
- Dashboard and analytics: streaks, monthly consistency, distribution, countdown, roadmap, interview and project progress, recent resources, charts loaded on demand.
- Password reset email through the Resend HTTP API (`RESEND_API_KEY`, `EMAIL_FROM`). Without them, development logs the link and production logs a warning.
- Fixes: repeated revision completion no longer double counts (B-12), notification inserts are deduplicated (B-11), timezone bug (B-08).
- Not done: email verification, web-dev progress sync to Postgres (B-07), paid courses, recurring occurrences in the planner and dashboard.

## Stage 1: UI redesign and structure cleanup (branch `prepforge-phase2`)

- New design system: shared Button, Card, Input, Select, Textarea, Field, Badge, Tabs, Section, PageHeader and more, built on the colour tokens in `globals.css`.
- Redesigned header, footer and landing page. The landing page numbers now come from the real data.
- Redesigned DSA patterns, roadmaps, project lab, interview questions, developer hub and core CS pages.
- Restyled login, signup, password reset and error pages, and the signed-in pages (dashboard, calendar, planner, settings, analytics, revisions).
- Page titles and descriptions for pages that had none. Sitemap now lists core CS, and robots blocks signed-in routes.
- Dashboard, calendar and planner now share one task form.
- Faster pages: search no longer ships all content data to every page. It asks the server as you type. The web-dev progress and revision screens no longer receive the full question set. The hub (`/developer`) and interview round (`/developer/interview`) still receive full question objects.
- Search shows loading, empty and error messages.

Stage 2 delivered most of the items that were open here; see the Stage 2 section above. Code splitting of the large signed-in pages is still open.

## PR #1: Merge, security and DSA rebuild

- Merged the two working branches (imp-d and vartika) into one.
- Security fixes: removed the hardcoded JWT secret, stopped leaking the password reset link, stored reset tokens hashed, added rate limiting, added session revocation, added route protection and a cross-origin write check in `proxy.ts`, added security headers, added input validation, enabled database TLS verification, and required the password to delete an account.
- Upgraded Next.js from 16.4.0 to 16.4.6 to fix critical remote code execution advisories. Removed the unused Prisma setup.
- Added database migrations, seed scripts and `.env.example`.
- Added CI: tests, typecheck, lint, build and dependency audit.
- Fixed timezone problems and hardcoded dates.
- Restyled signed-in pages to the grey and rust palette.
- Accessibility: focus rings, reduced motion, labelled buttons and inputs, dialog semantics.
- Added loading and error pages.
- Added the `/welcome` intro page.
- Restructured navigation with a More menu, and added `/bookmarks` and `/profile`.
- Rebuilt the DSA module: 22 patterns, 134 verified LeetCode questions, notes and revision scheduling.

# Bugs and Fixes

Functional bugs found while auditing `prepforge-overhaul`. Security issues are in `SECURITY_AUDIT.md`.

**Testing note:** no npm packages or database could be installed in the audit environment.
- "Unit-tested": covered by `npm run test:unit`.
- "Inspected": verified by reading the code, plus a syntax check of the changed file. It still needs a full build and a runtime check.

| ID | Severity | Bug | Status |
|---|---|---|---|
| B-01 | Critical | `main` contained only a README; the app lived on two diverged branches | Fixed (merged) |
| B-02 | Critical | Database schema never applied; `questions` table never seeded | Fixed (scripts) |
| B-03 | High | "Today" computed in UTC on the client (off by one day around midnight) | Fixed (client) |
| B-04 | High | Calendar and planner start on a hardcoded date, 2026-10-17 | Fixed |
| B-05 | Medium | ⌘K / Ctrl+K search shortcut advertised but not wired; Escape did nothing | Fixed |
| B-06 | Medium | README setup steps reference a missing `.env.example` and an uninstalled `ts-node` | Fixed |
| B-07 | Medium | Two separate progress systems (localStorage and Postgres) | Open (not done in stage 2) |
| B-08 | Medium | Server-side "today" uses the server timezone, not the user's | Fixed (analytics route still uses server date math) |
| B-09 | Low | The SQL "tester" never runs SQL and accepts any `SELECT` | Open |
| B-10 | Low | Prisma schema and seed are unused at runtime | Fixed |
| B-11 | Low | Notifications GET performs inserts; concurrent calls can duplicate | Fixed |
| B-12 | Low | Revision completion can be posted repeatedly, creating duplicate schedules | Fixed |
| B-13 | Low | package-lock.json out of sync with transitive deps; lockfile regenerated and repaired on a CI runner, committed | Fixed |

## Details

### B-01 Application split across two branches (Critical): Fixed
- **Where:**
  - `main` holds only `README.md`.
  - `imp-d` has the grey/rust redesign and web-dev practice mode.
  - `vartika` has auth, dashboard, calendar, planner and about 30 API routes.
- **Fix:** branch `prepforge-overhaul` merges both. Seven files conflicted:
  - In `layout.tsx`, `Header.tsx`, `page.tsx` and `globals.css`, the `imp-d` styling was kept.
  - The `vartika` auth context, nav logic, progress tracking and bookmark logic were kept. In `PatternQuestionsList.tsx` and `InterviewDirectory.tsx`, those hunks were taken from `vartika`.
  - The Header's dark dropdowns were restyled to the grey/rust palette.
  - `package-lock.json` came from `vartika`, whose dependencies are a superset of `imp-d`'s.
- **Tested:** inspected. A grep confirms no conflict markers remain, and a script confirmed every import resolves to an existing file and export.

### B-02 Schema never applied, catalogue never seeded (Critical): Fixed
- **Where:**
  - `src/lib/db/init.sql` had no runner.
  - `src/lib/db/seedQuestions.ts` had no caller.
- **Why it matters:**
  - On a fresh database every authenticated route fails with "relation does not exist".
  - Once tables exist, progress, bookmark and revision calls return 404, because `questions` is empty.
- **Fix:**
  - The schema moved to `db/migrations/0001_initial_schema.sql`, alongside the new `0002_security_hardening.sql`.
  - `scripts/db-migrate.mjs` (`npm run db:migrate`) applies each file once, in a transaction, tracked in `schema_migrations`.
  - `npm run db:seed` runs `scripts/seed-questions.ts`, which upserts and is idempotent. It now exits non-zero on failure.
- **Tested:** inspected only. No Postgres was available.

### B-03 UTC "today" on the client (High): Fixed client-side
- **Where:** `toISOString().split("T")[0]` in the calendar, dashboard, planner, revisions and onboarding pages.
- **Why it matters:** in India (UTC+5:30), "today" is yesterday until 05:30. In the US evening it's already tomorrow. Tasks land on the wrong day and month-range queries are off by one.
- **Fix:**
  - `src/lib/dates.ts` adds `toLocalDateString()`, which uses the browser timezone. All client usages now call it.
  - The `tasks/[id]` route uses it as well, to match how `pg` parses `DATE` columns.
- **Tested:** unit-tested under `TZ=UTC`, `Asia/Kolkata`, `America/Los_Angeles` and `Pacific/Kiritimati`.

### B-04 Hardcoded calendar and planner date (High): Fixed
- **Where:**
  - `src/app/calendar/page.tsx:31,38-39`
  - `src/app/planner/page.tsx:46-47`
- **Fix:** both now initialise lazily from the current local date.

### B-05 Search shortcut not wired (Medium): Fixed
- **Where:** the `Header.tsx` button shows `⌘K`, but nothing listened for the key. The modal shows an `ESC` hint that did nothing.
- **Fix:**
  - The Header listens for Cmd/Ctrl+K to toggle search.
  - Escape closes the search, the dropdowns and the mobile menu.
  - The search modal now has `role="dialog"`, `aria-modal` and labelled controls.

### B-06 Broken README setup (Medium): Fixed
- **What was wrong:**
  - The README referenced `.env.example`, which didn't exist, and `.gitignore` would have ignored it.
  - It told users to run `ts-node`, which isn't installed.
  - It described Prisma as the database layer.
- **Fix:**
  - Added `.env.example`, with variable names and descriptions only, and a `.gitignore` exception for it.
  - Rewrote the README database section.

### B-07 Two progress systems (Medium): Open
- **Stage 2 status:** not changed. Syncing the web-dev `localStorage` progress to Postgres needs a new table, an import of existing local data and conflict rules, and was left out rather than done partly. New modules (roadmaps, projects, interview, bookmarks) store progress in Postgres.
- **What happens:**
  - `src/lib/web-dev-progress.ts` keeps web-dev practice progress in `localStorage`, keyed by slug.
  - The `/api/questions/*`, `/api/revisions` and `/api/bookmarks` routes keep DSA, interview and core-CS progress in Postgres, keyed by `questions.id`.
- **Why it matters:**
  - Practice progress is lost on another device.
  - It never reaches the dashboard or analytics.
  - `/developer/revision` and `/revisions` show different queues.
- **Proposed fix:** see `IMPROVEMENT_ROADMAP.md`, phase 2.

### B-08 Server timezone for "today" (Medium): Fixed
- **What happens:** routes such as `dashboard`, `revisions`, `notifications`, `planner/*` and `calendar/summary` compute today on the server, which is UTC on Vercel.
- **Fix:** migration 0003 adds `profiles.timezone` (default `UTC`). Onboarding and settings send the browser zone. `src/lib/time.ts` and `src/lib/user-time.ts` (`getUserToday`) compute dates in that zone for the dashboard, revisions, notifications, planner, calendar summary, question progress and analytics stats helpers. `GET /api/analytics` still has some server-date math. Not run against a database in the build sandbox.

### B-09 SQL tester is a mock (Low): Open
- **What happens:** `src/app/api/questions/sql-test/route.ts` pattern-matches two questions and returns "Verified" for any other `SELECT`.
- **Why it matters:** this is safe because no SQL runs, but users get misleading feedback.
- **Decision needed:** label it as a self-check, or remove it. A real SQL sandbox is out of scope.

### B-10 Unused Prisma layer (Low): Fixed
- **What happens:**
  - Nothing in `src` imports `@prisma/client`.
  - `prisma/seed.ts` seeds only technologies and patterns, and its other imports are unused.
- **Fix:** removed `prisma`, `@prisma/client` and the `prisma/` directory. Raw SQL in `db/migrations` is the only schema. Git history keeps the old files.

### B-11 Notifications GET writes (Low): Fixed
- **What happens:** `api/notifications/route.ts` inserts reminder notifications inside a GET, using a check-then-insert sequence.
- **Fix:** migration 0003 adds `notifications.dedupe_key` with a unique partial index on `(user_id, dedupe_key)`. Inserts use `ON CONFLICT ... DO NOTHING`, so concurrent calls cannot duplicate. The GET still writes; a scheduled job remains an option. Migration 0003 also adds the partial unique index `uq_revision_open_per_question` (one open revision per user and question).

### B-17 Progress route reset confidence and stacked revisions (Low): Fixed
- **What happens:** every progress post wrote `confidence_level = 3` even when the client sent none, so a notes-only save reset it. `scheduleRevision` used `ON CONFLICT DO NOTHING` on a table with no unique constraint, so each solve toggle added another open revision.
- **Fix:** confidence is only written when sent (default 3 on first insert). A revision is inserted only if the user has no open one for that question. The DSA list also stops sending `scheduleRevision` when one is already open. The request shape is unchanged. Not run against a database in the build sandbox.

### B-12 Repeated revision completion (Low): Fixed
- **What happens:** `api/revisions/[id]/complete` didn't check `is_completed`, so repeated posts inserted extra future schedules and bumped `revised_count` again.
- **Fix:** the UPDATE now has `AND is_completed = FALSE` and is scoped by `user_id`. When it matches no row the route returns 409 and does nothing else (no counter bump, no new schedule). The revisions page refreshes its list on 409. Not run against a database in the build sandbox.

### B-13 Stale package-lock.json (Low): Fixed
- **What happens:** `npm ci` fails in CI because `package-lock.json` is missing or has mismatched transitive entries (for example vitest, vite, rolldown, source-map-js). Top-level dependencies match.
- **Fix:** the lockfile was regenerated and repaired on a registry-connected CI runner (the audit sandbox had no npm registry access), validated with `npm ci --dry-run` in CI run 46323288446, and committed. `.github/workflows/ci.yml` uses `npm ci` and `cache: npm`.

### B-14 Header More menu stays open after keyboard focus leaves (Low): Fixed
- **What happens:** tabbing out of the "More" menu left it open, because only Escape and outside clicks closed it.
- **Fix:** the wrapper has an `onBlur` handler that closes the menu when `relatedTarget` is outside the wrapper. Escape and click-outside are unchanged.

### B-15 Silent failures on bookmarks and calendar (Low): Fixed
- **What happens:** a failed bookmark removal showed nothing. A failed calendar refetch after a successful first load left stale data with no message.
- **Fix:** `/bookmarks` shows a `role="alert"` message and keeps the item. `/calendar` shows a non-blocking `role="alert"` banner with a Retry button above the existing data.

### B-16 queueMicrotask workarounds for set-state-in-effect (Low): Fixed
- **What happens:** `onboarding/page.tsx` and `AuthContext.tsx` deferred state updates with `queueMicrotask` to dodge `react-hooks/set-state-in-effect`.
- **Fix:** onboarding uses lazy initial state for the target date and render-time prefill from user/profile. AuthContext reads the theme through `useSyncExternalStore` (server snapshot `dark`), and loads the session and notifications with promise callbacks guarded by a `cancelled` flag.
- **Left as is:** `lib/web-dev-progress.ts` calls `queueMicrotask` inside a `useSyncExternalStore` subscribe function to notify the store once after hydration. That is not a state update in an effect. The `queueMicrotask` mentions in `InteractiveConsole.tsx` and `src/data/*` are study content text.

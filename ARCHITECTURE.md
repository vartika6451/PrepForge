# PrepForge Architecture

This document describes the current state of the `prepforge-overhaul` branch.

## Overview

```
Browser
  │  HttpOnly cookie: prepforge_session (JWT: sub, ver)
  ▼
src/proxy.ts ──────────── API writes: reject cross-origin Origin
  │                       Private pages: no valid JWT → /login
  ▼
Next.js App Router (single deployment)
  ├── Server components ── public content from src/data/*.ts (no DB)
  ├── Client pages ─────── dashboard, calendar, planner, … fetch /api/*
  └── Route handlers ───── src/app/api/**  ──►  src/lib/auth  ──►  src/lib/db (pg Pool)
                                                                       │
                                                                       ▼
                                                                  PostgreSQL
```

The app is a single Next.js application with no separate backend service.

## Layers

| Layer | Location | Responsibility |
|---|---|---|
| Edge of request | `src/proxy.ts` | Page gating (JWT check) and CSRF origin check. No DB access |
| Session tokens | `src/lib/auth/session-token.ts` | Sign and verify HS256 JWTs (`iss`, `aud`, `exp`, `ver`). No DB, so it is safe to use in the proxy |
| Auth service | `src/lib/auth/index.ts` | Password hashing (bcrypt 12), cookies, `getCurrentUser()` (DB re-check of user and `token_version`), `revokeAllSessions()` |
| Route list | `src/lib/auth/routes.ts` | Which pages are private and which are auth-only |
| Security helpers | `src/lib/security/*` | Password policy, rate limiter, origin check, reset-token hashing |
| Validation | `src/lib/validation/*` and inline zod schemas | Every request body is parsed before use |
| Data access | `src/lib/db/index.ts` | `query()` (parameterized, redacted logging) and `withTransaction()` |
| Content | `src/data/*.ts` and `src/lib/data` | Static, typed catalogue (patterns, questions, roadmaps, projects) |
| Client state | `src/context/AuthContext.tsx` | Current user, profile, notifications, theme |
| Practice store | `src/lib/web-dev-progress.ts` | localStorage-only web-dev practice progress (see "Known debt") |

## Component library and shell

- `src/components/ui/*`: presentational primitives (Button, Card, Input, Select, Textarea, Field, Badge, Tabs, EmptyState, Section, PageHeader, Container, Modal, Skeleton, StateMessage, CodeBlock, DifficultyBadge, PlatformBadge). They use the Tailwind tokens from `@theme` in `globals.css` (`canvas`, `nav`, `surface`, `heading`, `body`, `accent`, `border`, `status-*`). Prefer them and the token classes over raw `bg-[#...]` values.
- `src/components/tasks/TaskForm.tsx` and `src/hooks/useTaskForm.ts`: the add-task form and its state, shared by dashboard, calendar and planner.
- Shell: `src/app/layout.tsx` renders Header, `main` and Footer. Both are hidden on `/welcome`.

## Search flow

`SearchModal` (client, in the Header) holds only the input and result state. After a 200 ms pause it calls `GET /api/search?q=...`, which runs `searchGlobal` on the server and returns `{ query, count, results }`. The route is public and `proxy.ts` lets GET requests under `/api/` through. Each new keystroke aborts the previous request. Content data stays out of the client bundle.

## Web-dev data flow

Server pages read the question set from `src/lib/data/web-dev.ts` and pass props to client components: summaries (`WebDevQuestionSummary`) for progress and revision, full questions for the hub, practice and interview views. Client components must not import `@/lib/data/web-dev` or `@/data/web-dev-questions`. `@/data/web-dev-topics` (small) may be imported.

## Overlapping pages

Two progress systems exist (A-1): Postgres-backed `/revisions` and `/analytics`, and localStorage-backed `/developer/revision` and `/developer/progress`. `/interview-questions` (content by technology), `/developer/interview` (timed practice round) and `/core-cs` (CS and SQL notes) serve different purposes. They stay separate and link to each other until the stores are unified in stage 2.

## Intro page

`/welcome` is a standalone, pure-CSS animated intro. `src/proxy.ts` sends a first-time visitor from `/` to `/welcome` with a 307 and sets the `prepforge_intro` cookie (httpOnly, SameSite Lax, one year), so it shows once per browser with no client-side flash. The decision lives in `src/lib/intro.ts`: only GET requests for exactly `/`, with no intro cookie and no valid session, from a non-bot user agent that accepts `text/html`. Crawlers and link previews always get `/`, which stays the canonical, indexable page. `/welcome` is `noindex`, not in the sitemap and not a protected route. Header and Footer render nothing on it. No existing URL changes. Animations are disabled under `prefers-reduced-motion`, leaving a static page.

## Navigation

The header menu comes from `src/lib/navigation.ts` (plain data plus `isNavActive`). Signed-in primary items: Dashboard, DSA Patterns, Roadmaps, Interview Prep, Project Lab, Calendar, Bookmarks, Profile. Planner, Analytics, Revisions, Core CS & SQL and Developer Hub sit under a More disclosure menu (desktop) and a labelled group in the mobile drawer. Active links carry `aria-current="page"`; Escape and outside click close the menu. `/bookmarks` is a thin client page over `GET /api/bookmarks` and the question bookmark toggle. `/profile` redirects to `/settings`, and Profile is also active on `/settings`. Both are protected routes.

## DSA Patterns module

- `src/data/patterns.ts`: 22 patterns plus `LEGACY_PATTERN_SLUGS` and `resolvePatternSlug()` (pure, no alias imports, covered by `tests/unit/dsa-data.test.ts`). `src/data/questions.ts`: curated LeetCode questions; `patternSlugs` may list several patterns and ids are stable.
- `/dsa-patterns` is a minimal grid: name, short explanation, question count and, for signed-in users only, a completion bar built from `GET /api/questions?type=dsa`. Signed-out users see no progress.
- `/dsa-patterns/[slug]` shows the explanation, recognition clues, when to use it, important concepts, approaches, pitfalls and the question list (search, difficulty, status and revision filters, completion toggle, bookmark, notes, revision scheduling). A legacy slug issues `permanentRedirect` to its new home; unknown slugs return 404.
- Notes use `personalNotes` on `POST /api/questions/[id]/progress`; the client re-sends the current status so a notes-only save keeps it. Revision uses `scheduleRevision` and `revisionDays`, and the revision date comes from `has_revision_scheduled` and `next_revision_date` on `GET /api/questions`. No new tables or migrations.
- `npm run db:seed` upserts DSA rows by id. `category` is the primary (first listed) pattern name, `pattern_or_topic` lists all pattern names, `tags` holds pattern slugs.

## Authorization model

1. `getCurrentUser()` verifies the cookie JWT. It then loads the user and rejects the token if the user is gone or `token_version` changed.
2. Every user-data query includes `WHERE user_id = <session user id>`. Ids from the request body are never trusted for ownership.
3. `proxy.ts` is a convenience gate for pages. It is **not** the security boundary for data. Route handlers are.
4. Postgres RLS is enabled with no policies on user tables. That denies access to every role except the owner role the app uses. It protects against direct access through a hosted provider's REST API (for example Supabase `anon`). `questions` allows public read only.

## Database

- Migrations live in `db/migrations/NNNN_name.sql`. `npm run db:migrate` applies them in order, each in a transaction, and records them in `schema_migrations`.
- Catalogue seed: `npm run db:seed` upserts `src/data` questions into `questions`.

Main tables (from `0001_initial_schema.sql`):

| Table | Key | Purpose |
|---|---|---|
| users | UUID | Credentials, `token_version`, hashed reset token |
| profiles, user_preferences | `user_id` UNIQUE | Profile and goals, settings |
| questions | VARCHAR id (`q-1`, `cs-os-1`, …) | Public catalogue of DSA, interview and core-CS/SQL questions |
| user_question_progress | (user_id, question_id) UNIQUE | Status, notes, confidence |
| bookmarks | (user_id, question_id) UNIQUE | Legacy question bookmarks. Backfilled into `user_bookmarks` by 0003, no longer written |
| revision_schedules | UUID; partial UNIQUE (user_id, question_id) WHERE is_completed = FALSE | Spaced-repetition items, one open item per question |
| tasks, task_completions | UUID; (task_id, date) UNIQUE | Calendar tasks and completion history |
| daily_activity | (user_id, date) UNIQUE | Aggregates for streaks and charts |
| preparation_plans, study_sessions, notifications | UUID | Planner, logged time, in-app notices |

All user tables reference `users(id) ON DELETE CASCADE`.

### Platform module tables (`0003_platform_modules.sql`)

Catalogue content (roadmaps, projects, milestones) stays in `src/data/*.ts` and is addressed by stable text ids. There are no catalogue tables or FKs for it. Validate ids against `src/data` in the route.

| Table | Key | Columns and rules |
|---|---|---|
| user_bookmarks | UUID; UNIQUE (user_id, item_type, item_id) | `item_type` in `dsa_question`, `interview_question`, `resource`, `project`, `topic`, `roadmap_topic`; `item_id` text (`q-1`, `iq-js-1`, slugs); `note`; `created_at`. `iq-*` ids use `interview_question`, other question ids use `dsa_question` |
| user_notes | UUID; UNIQUE (user_id, item_type, item_id) | Same `item_type` set; `body` (max 5000); `created_at`, `updated_at` |
| user_roadmap_progress | (user_id, roadmap_id, topic_id) | One row per completed topic; `completed_at`. Delete the row to un-complete |
| user_project_progress | (user_id, project_id) | `status` in `saved`, `in_progress`, `completed`; `started_at`, `completed_at`, `notes`, timestamps. No row means not started |
| user_project_milestones | (user_id, project_id, milestone_id) | One row per completed milestone; `completed_at` |
| user_question_progress (extended) | (user_id, question_id) | New `revised_count`, `last_revised_at`. Interview-question revision reuses this table plus `revision_schedules` |

Migration `0004_legacy_bookmark_notes.sql` copies any `user_bookmarks.note` into `user_notes` (the only note store the API reads) and clears the old column.

Other 0003 changes: `profiles.timezone` (IANA name, default `UTC`); `tasks.category` also allows `interview`, `project`, `mock_interview`, `learning`; `notifications.dedupe_key` with a partial unique index on (user_id, dedupe_key) so alerts are inserted with `ON CONFLICT DO NOTHING` (B-11). All new user tables have RLS enabled with no policies.

### Skill roadmaps and progress API

`src/data/dev-roadmaps.ts` holds six skill roadmaps (Frontend, Backend, Programming, Database, DevOps and Cloud, Computer Science) with stable ids (`dr-*` for roadmaps, kebab-case topic ids). Each has beginner, intermediate and advanced topics, free resources, an official docs URL, interview questions, assignments and project slugs from `src/data/projects.ts`. The file header records how every URL was verified (GitHub-hosted docs repositories via `gh api`). `paidCourses` is empty everywhere because paid pages cannot be verified that way. The older career tracks in `src/data/roadmaps.ts` are unchanged and share the `/roadmaps/[slug]` route; skill roadmap slugs are checked first.

`/roadmaps` lists both groups. `/roadmaps/[slug]` for a skill roadmap renders `DevRoadmapView` (server) with `DevRoadmapTracker` (client: level tabs, topic checklist, progress bar). Both client components use `useRoadmapProgress`. Guests see a sign-in prompt, and the roadmap pages stay public.

| Route | Auth | Behaviour |
|---|---|---|
| `GET /api/roadmaps/progress[?roadmapId=]` | Required (401 otherwise) | `{ progress: { [roadmapId]: topicId[] } }` for the session user |
| `POST /api/roadmaps/progress` | Required | Body `{ roadmapId, topicId }`. Inserts into `user_roadmap_progress`, idempotent |
| `DELETE /api/roadmaps/progress` | Required | Same body. Deletes the row, idempotent |

The body is validated by `roadmapProgressSchema` (`src/lib/validation/roadmaps.ts`), which rejects ids that are not in the catalogue. Every query is scoped by `user_id`.

### Timezones

`src/lib/time.ts` holds pure helpers (`isValidTimeZone`, `getTodayInTimeZone`, `addDaysToDateString`, `getBrowserTimeZone`). `src/lib/user-time.ts` (`getUserToday(userId)`) reads `profiles.timezone`. Server routes that need "today" (dashboard, revisions, notifications, planner, calendar summary, question progress) use it instead of `new Date().toISOString()`. The browser timezone is sent on onboarding and settings save and validated with `timeZoneSchema`.

## Environment

The full list with descriptions is in `.env.example`.

| Variable | Scope | Required |
|---|---|---|
| `DATABASE_URL` | Server | Yes |
| `AUTH_SECRET` (≥ 32 chars) | Server | Yes. Session signing fails without it |
| `NEXT_PUBLIC_APP_URL` | Public | Yes, for reset links, robots.txt and the sitemap |
| `RESEND_API_KEY`, `EMAIL_FROM` | Server | No. Both are needed to send email |
| `DATABASE_CA_CERT`, `DATABASE_POOL_MAX` | Server | No |

## Deployment (Vercel + managed Postgres)

1. Create the database, for example on Supabase or Neon. Run `npm run db:migrate` and then `npm run db:seed` against it.
2. Set the environment variables above in Vercel for Production and Preview. Use a different `AUTH_SECRET` for each.
3. Deploy. CI (`.github/workflows/ci.yml`) runs unit tests, typecheck, lint, build and `npm audit` on every PR.
4. Before launch, see the deployment checklist in `IMPROVEMENT_ROADMAP.md`. Set `RESEND_API_KEY` and `EMAIL_FROM` or password reset emails are not sent. Run `npm run db:migrate` and `npm run db:seed` on every release that adds migrations or questions.

## Email

`src/lib/email`: `types.ts` (`Mailer`, `EmailMessage`), `config.ts` (pure `selectMailerMode`: `resend` when `RESEND_API_KEY` and `EMAIL_FROM` are set, `console` in development otherwise, `disabled` elsewhere), `templates.ts` (pure, HTML-escaped password reset template), `resend.ts` (Resend HTTP API via `fetch`), `index.ts` (`sendEmail`, which never throws). `POST /api/auth/forgot-password` creates the hashed reset token as before and then schedules `sendEmail` with `after()` from `next/server` (documented in the Next.js docs, `after.mdx`). The response is not delayed, so known and unknown accounts answer in the same time, and the platform keeps the invocation alive until the send finishes. Trade-off: delivery runs after the response, so a failed send is only visible in the server log. The reset link is printed only in development and never in production logs. The response is the same generic message in every case. Email verification is not implemented: `users.email_verified` exists but is never set, and no verification token storage or `/api/auth/verify-email` route exists.

## Known debt

The full list is in `AUDIT_REPORT.md`.

- **Two progress stores.** localStorage holds web-dev practice. Postgres holds everything else.
- **Large client pages from `vartika`.** They use their own dark palette.
- **Web-dev pages still serialize the question set into the page payload** (hub, practice, interview). Large client pages (dashboard, calendar, onboarding, core-cs) are not code split.

## Interview preparation

`src/data/interview-questions.ts` holds the curated `iq-*` questions (ids are never renumbered). `technologySlug` is the URL segment and the question's category; `src/data/interview-categories.ts` lists the 18 categories (Java, JavaScript, TypeScript, React, Next.js, Node.js, Express, Python, FastAPI, SQL, DBMS, Operating Systems, Computer Networks, OOP, System Design, REST APIs, Authentication, HR Questions) and maps the legacy `postgresql` slug into SQL. `scripts/seed-questions.ts` already upserts every interview question into `questions`, so new ids need only `npm run db:seed`.

`/interview-questions` renders `InterviewDirectory` with search, category and difficulty filters, personal views (unrevised, revised, bookmarked), expandable answers and a per-category revised progress panel. Pure filtering and progress maths live in `src/lib/interview-progress.ts`. `useInterviewState` loads and saves user state; guests can read everything and see a sign-in prompt instead of tracking controls.

API (all scoped by `user_id`, 401 when signed out): `GET /api/interview-questions/progress` returns status, bookmark, `revisedCount` and `lastRevisedAt` for touched questions. `POST /api/interview-questions/progress` with `{questionId}` (zod, id must exist in the catalogue) upserts `user_question_progress` and increments `revised_count`. Bookmarks reuse `POST /api/questions/[id]/bookmark` (`user_bookmarks`, type `interview_question`) and mastered reuses `POST /api/questions/[id]/progress`.

## Project Lab and project progress API

`src/data/projects.ts` holds 24 projects in seven Project Lab categories (`PROJECT_LAB_CATEGORIES` in `src/data/project-lab-categories.ts`: Frontend, Backend, Full-stack, Database, Cloud, Developer tools, SaaS). The older `category` field (technology track) and every existing slug are unchanged; `labCategory` is the new filter field. Each project has a tech stack, problem statement (`problemSolved`), core features, optional advanced features (`stretchGoals`), milestones, expected outcome, learning objectives (`skillsLearned`) and a deployment checklist. Reference links are limited to documentation pages verified through GitHub-hosted docs repositories (`gh api`); no project links to a GitHub repository because none were verified.

Milestone ids are derived, not stored: `${slug}-m${position}` (`withMilestoneIds`). Progress rows reference them, so append new milestones at the end and never reorder.

Progress is keyed by project id (`proj-*`) in `user_project_progress` and `user_project_milestones`. All queries are scoped by `user_id`; signed-out requests get 401.

| Route | Purpose |
|---|---|
| `GET /api/projects/progress` | Tracked projects with status, notes and completed milestone ids. Optional `?projectId=` |
| `PUT /api/projects/progress` | Save a project, set `status` (`saved`, `in_progress`, `completed`) or update `notes` (max 5000) |
| `DELETE /api/projects/progress` | Stop tracking: removes the progress row and milestone checks |
| `PUT /api/projects/milestones` | Check or uncheck a milestone. Creates the progress row, starts the project, and sets status to `completed` when every milestone is checked (`getStatusAfterMilestoneChange` in `src/lib/project-progress.ts`) |

Zod schemas in `src/lib/validation/projects.ts` reject unknown project and milestone ids. UI: `ProjectDirectory` (category and difficulty filters, "My projects" toggle, per-card progress), `ProjectTracker` (save, start, complete, milestone checkboxes, progress bar, personal notes) and `useProjectProgress`. The project page also has a bookmark toggle (`user_bookmarks`, `item_type = 'project'`, see Bookmarks and notes). It is separate from the "Saved" status in `user_project_progress`.

## Calendar and recurring tasks

- `src/app/calendar/page.tsx` only composes `src/components/calendar` (`CalendarToolbar`, `CalendarGrid`, `DayPanel`, `TaskRow`, `PeriodSummary`, `useCalendarData`). Month and week views share one grid. The visible range, period shifts and label come from the pure, string-based `src/lib/calendar-range.ts`.
- "Today" comes from `GET /api/calendar/summary` (`today`, computed with `getUserToday` in the user's timezone). The browser date is used only for the first request.
- Recurrence is pure and in `src/lib/recurrence.ts`. A recurring task is one `tasks` row: `due_date` is the first occurrence and `repeat_days` holds weekday keys (`sun`..`sat`, validated by zod). Later occurrences are never stored. The summary route computes them with `expandRecurrence` for the requested window.
- Completion: the first occurrence uses `tasks.is_completed` (PATCH `/api/tasks/[id]`). Later occurrences use `task_completions (task_id, completion_date)` through `POST /api/tasks/[id]/occurrence` `{date, isCompleted}`, which also adjusts `daily_activity`. The route rejects dates that are not a later occurrence.
- Editing or deleting any occurrence changes the whole series. Dates of later occurrences cannot be moved.
- Missed means `date < today` and not completed (`isTaskMissed`). Summary days carry `missed` and `status` (`getDayStatus`), and the summary has `totalMissed` and `byCategory` for the visible period.
- Limitation: planner, dashboard and reminders read stored task rows, so later occurrences of recurring tasks appear only in the calendar.

## Bookmarks and notes

- `user_bookmarks` and `user_notes` (migration 0003) are keyed by `(user_id, item_type, item_id)` and every query filters by the session user. Notes are independent of bookmarks, so removing a bookmark keeps the note.
- Item types: `dsa_question` (also core CS ids), `interview_question`, `resource`, `project`, `topic`, `roadmap_topic` (id `<roadmapId>:<topicId>`).
- `src/lib/bookmarks.ts` is pure: `createBookmarkCatalogue` resolves title, subtitle and links from typed `src/data`, and `checkBookmarkInput` validates a pair. `src/lib/bookmark-catalogue.ts` wires it to the real data, and `src/lib/validation/bookmarks.ts` wraps it in zod. Titles are never taken from the client, and unknown ids are rejected.
- API: `GET /api/bookmarks` (default: legacy question rows for `/revisions`; `?view=all` resolved items with notes; `?view=keys&types=` ids for buttons), `POST` and `DELETE /api/bookmarks` `{itemType, itemId}`, `PUT /api/notes` `{itemType, itemId, body}` (empty body deletes). The older `POST /api/questions/[id]/bookmark` toggle still works.
- UI: `/bookmarks` has type filter, search over title, subtitle and note, and note editing. `BookmarkProvider` loads the keys once per page and `BookmarkButton` toggles. Buttons exist on learning resources (`/developer/[slug]`), projects (`/projects/[slug]`) and roadmap topics.

## Dashboard and analytics

- `src/lib/stats.ts` holds the pure helpers (no imports, unit-tested in `tests/unit/stats.test.ts`): `computeStreaks`, `getMonthlyConsistency`, `getDistribution`, `getCountdownDays`, `getLastDates`, `getPercent`, `mergeRecentItems`, `getNextRoadmapTopic`. Dates are `YYYY-MM-DD` strings; the caller passes "today" from `getUserToday(userId)`, so everything follows the user's timezone.
- `src/lib/dashboard-data.ts` (server only) loads roadmap, project and interview progress and the recently accessed list. All queries are scoped by `user_id`; catalogue totals come from `src/data`, never from hardcoded numbers.
- "Recently accessed resources" has no tracking table. It is derived from the newest rows of `user_bookmarks`, `user_notes`, `user_question_progress`, `user_roadmap_progress` and `user_project_progress`, resolved to titles and links through `bookmarkCatalogue`, deduplicated and sorted by timestamp.
- `GET /api/dashboard` returns today's tasks, streaks, daily goal (`profiles.daily_study_hours` against today's `daily_activity.study_minutes`), weekly strip, upcoming tasks (due after today) and revisions, progress for DSA/roadmaps/interview/projects, continue-learning targets and `daysUntilInterview` (from `profiles.target_date`, null when unset, negative once passed).
- `/dashboard` is a client page split into `src/components/dashboard/*` (SummaryCards, TodayTasks, ProgressPanel, ActivityPanel, LearningPanels, CountdownBadge). Each panel renders its own empty state.
- `GET /api/analytics` returns questions completed, roadmap topics completed, weekly activity, six-month consistency, task completion, learning distribution, heatmap and insights, all computed in the user's timezone. `/analytics` loads the recharts panels (`src/components/analytics/AnalyticsCharts.tsx`) through `next/dynamic` with `ssr: false`.

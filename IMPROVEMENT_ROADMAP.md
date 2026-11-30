# PrepForge Improvement Roadmap

The phases below are ordered by dependency and risk. Each one should land as its own PR that keeps CI green.

## Phase 0: Done on `prepforge-overhaul`

- Merged `imp-d` and `vartika` into one branch.
- Security hardening: S-01 to S-20 in `SECURITY_AUDIT.md`.
- Database migrations and seed scripts. `.env.example`.
- Client-side timezone fix and removal of the hardcoded dates.
- Search shortcut wired.
- Unit tests and the CI workflow.

## Stage 1 (branch `prepforge-phase2`): done

- Design system in `src/components/ui` (Button, Card, Input, Select, Textarea, Field, Badge, Tabs, EmptyState, Section, PageHeader, Container, Modal and others) built on the `@theme` tokens.
- Redesigned header, footer and landing page. Public pages (DSA, Roadmaps, Project Lab, Interview, Developer Hub, Core CS), auth pages and error pages restyled.
- Per-route metadata, sitemap and robots updates.
- Shared task form for dashboard, calendar and planner (A-3).
- Search modal uses `/api/search` (P-1). Web-dev client components no longer bundle the question set (P-2).

## Stage 2 (branch `prepforge-phase2`): done except the items listed under "Not done"

Done: platform tables and timezones, skill roadmaps with progress, 18 interview categories (74 questions), Project Lab tracking (24 projects), calendar week view and recurring tasks, multi-type bookmarks and notes, dashboard and analytics with real data, password reset email via Resend (S-21), revision completion guard (B-12), notification dedupe (B-11).

Not done: email verification, web-dev `localStorage` to Postgres sync (B-07), verified paid courses, recurring occurrences outside the calendar (planner and dashboard), a bookmark button for roadmap topics (the API supports it), code splitting of the remaining large client pages.

Original stage 2 list:

- New DB tables and migrations for per-user progress.
- Roadmaps tracking: topic completion.
- Interview Prep expansion to the brief's 18 categories, with revised status.
- Project Lab tracking: save, start, milestones, notes.
- Calendar features: weekly view, edit dialog, recurring tasks, missed tasks.
- Multi-type bookmarks (patterns, roadmaps, projects, topics).
- Dashboard analytics with real data.
- Email provider (S-21) for reset and verification.
- Single progress store (A-1) and merging the overlapping pages (A-2).
- Code-split the large client pages (P-3) and slim the web-dev page payloads (P-2 remainder).
- Finish moving the 50 files that still use raw `bg-[#...]` colors onto the tokens.

## Phase 1: Verify and stabilise

1. ~~Run CI on the PR and fix whatever `tsc`, `eslint` and `next build` report.~~ Done: CI run 46322989414 passes unit tests, typecheck, lint, build and `npm audit`.
2. Run the migrations and seed against a scratch Postgres. Then manually check:
   - register → onboarding → dashboard
   - create, complete, un-complete and delete a task
   - mark a DSA question solved
   - password change signs out a second browser
3. Add integration tests for the route handlers against a test database. Required cases:
   - unauthenticated → 401
   - user B cannot PATCH or DELETE user A's task (404)
   - malformed input → 400
   - an expired or tampered cookie is rejected
4. Remove unused dependencies, regenerate the lockfile, and run `npm audit` (partly done: Prisma removed, lockfile regenerated, audit reports 0 vulnerabilities; the rest are pending and need another lockfile regeneration):
   - `@supabase/supabase-js`
   - `recharts`, unless the charts in Phase 4 use it
   - `react-hook-form` and `@hookform/resolvers`, unless the form work adopts them
   - Prisma (done, removed, B-10)
5. Add Playwright smoke tests: protected-route redirects, mobile navigation, and the auth flows.

## Phase 2: Unify data and auth

1. **One progress store.** Move the web-dev practice data (`web-dev-progress.ts`) to the server:
   - Seed the 36 web-dev questions into `questions`.
   - Store attempts, bookmarks and revisions in the existing tables.
   - Keep localStorage only as an offline cache, or for signed-out users.
   - Then merge `/revisions` with `/developer/revision` and `/analytics` with `/developer/progress`.
2. **User timezone (B-08).** Add `profiles.timezone`, set it at onboarding, and use it for every server-side "today".
3. **Email delivery (S-21).** Required for production password reset and for email verification.
4. **Auth platform decision.**
   - **Option A:** keep the custom auth and add email verification plus a correct Google OAuth flow (`state`, PKCE, ID-token `aud` check).
   - **Option B:** migrate to Supabase Auth with `@supabase/ssr`. This gets verification, reset mail and OAuth, and replaces `users` with `auth.users` and `profiles`. RLS policies then use `auth.uid()`, because the browser can query directly.
   - Option B is a larger migration with a user-data move. It should be decided before Phase 4 adds tables.
5. Shared rate-limit store in Redis or Upstash (S-23).

## Phase 3: Design system and UI consistency

Status: items 2, 3 and 4 are done. Item 1 is partly done (Modal, Skeleton and StateMessage exist; Button, Card, Input, Badge are not extracted). Item 6 is done (intro at `/welcome`). Item 5 is done (main navigation, More menu, mobile drawer, `/bookmarks`, `/profile`); multi-type bookmarks (patterns, roadmaps, projects) are a later database phase. `queueMicrotask` still remains in onboarding, `InteractiveConsole`, `AuthContext` and web-dev progress.

1. Extract design tokens. They already exist in `globals.css` `@theme`. Build a small set of primitives on them: Button, Card, Input, Dialog with focus trap, Badge, EmptyState, Skeleton.
2. Restyle the `vartika` pages to the grey/rust palette, page by page, without changing behaviour: auth pages, dashboard, calendar, planner, settings, onboarding, analytics, revisions, core-cs. Remove the white/orange `.light` theme (V-2).
3. Accessibility pass:
   - `focus-visible` rings
   - `motion-reduce:` variants
   - labels on icon buttons and filter inputs
   - fix the nested `<button>` in `<Link>` (X-1)
   - dialog semantics for the task modals
4. Add `loading.tsx` and `error.tsx` per route group, plus a `global-error.tsx`.
5. Navigation per the brief (done): Dashboard, DSA, Roadmaps, Interview, Project Lab, Calendar, Bookmarks and Profile, with a mobile drawer.
6. Done: animated intro page at `/welcome`, with a "Start Preparing" button leading to the existing app. Respects `prefers-reduced-motion`.

## Phase 4: Feature modules from the brief

Status: done in stage 2 except the gaps noted in the table and the Stage 2 section above.

Each module separates public catalogue tables from per-user progress tables, with migrations and RLS.

| Module | Builds on | Main work |
|---|---|---|
| DSA Patterns | 22 patterns, 134 questions (done, see below) | Done: 22 brief categories, notes, revision scheduling and status, per-pattern progress, filters. Open: verified HackerRank, Codeforces, GFG and CodeChef links (see gap below) |
| Roadmaps | 4 roadmaps | Done (6 skill roadmaps, no verified paid courses). The roadmaps listed in the brief, with ordered topics, verified free and paid resources (labelled), and topic completion tracking |
| Interview Prep | 13 questions | Done (74 questions). The 18 categories from the brief, with expandable answers, revised status and per-topic progress |
| Project Lab | 16 projects | Done (24 projects). Save and start a project, milestone completion, notes |
| Calendar | Existing task CRUD | Done, recurring occurrences only inside the calendar. Weekly view, edit dialog, recurring tasks (`repeat_days` is stored but unused), missed-task view |
| Bookmarks & Notes | `bookmarks` (questions only) | Done (`user_bookmarks`, `user_notes`; no topic button yet). A polymorphic or per-type bookmark for resources, projects and topics. A searchable `/bookmarks` page |
| Dashboard | `/api/dashboard` | Done. Real-data widgets only, with empty states for new users |

**DSA Patterns status.** All 134 questions are LeetCode. q-1..q-69 are the original set (ids unchanged). q-70..q-134 were added in this phase. Every LeetCode slug and difficulty was checked against the [doocs/leetcode](https://github.com/doocs/leetcode) repository through the GitHub API: for each problem number, `solution/<range>/<number>.<Title>/README_EN.md` has a header link `https://leetcode.com/problems/<slug>` and a `difficulty:` front-matter field, and both match `src/data/questions.ts`. leetcode.com itself returned 403 from the build sandbox, so the pages were not opened directly. Notes are original short strategy hints; no problem statements are copied.

**Unverified-platform gap.** No HackerRank, Codeforces, GeeksforGeeks or CodeChef links were added, and the `Platform` type is unchanged. Those sites were not reachable from the build sandbox and no GitHub-hosted index with exact URLs and difficulties was checked, so adding them would have meant guessing URLs. To close the gap, collect exact URLs by hand, add them to `src/data/questions.ts`, extend `Platform` and the platform filter, and extend the link checker below.

**Content rule:** every external link added must be checked by hand. Add a CI link checker that runs on `src/data`.

## Phase 5: Performance and SEO

- ~~Move global search to `/api/search` (P-1).~~ Done.
- ~~Stop client components importing the web-dev question set (P-2).~~ Done for the client bundle. Page payload slimming remains.
- Split the large client pages, and use `next/dynamic` for charts.
- Page-level `metadata` and Open Graph data. The sitemap should include dynamic slugs.

## Phase 6: Optional

These come only after Phases 1-5 are stable:
- target interview date countdown
- weak-topic tracking
- weekly report
- progress export as PDF or CSV
- PWA

## Deployment checklist

- [ ] `AUTH_SECRET` set separately for Production and Preview (≥ 32 chars)
- [ ] `DATABASE_URL` points to the production database; migrations and seed applied
- [ ] `NEXT_PUBLIC_APP_URL` set to the production origin
- [ ] `RESEND_API_KEY` and `EMAIL_FROM` set (S-21), otherwise password reset emails are not sent
- [ ] `npm run db:migrate` then `npm run db:seed` run against the production database after each deploy that adds migrations
- [ ] If on Supabase: verify with the anon key that user tables return no rows and `questions` is read-only
- [ ] CI green: tests, typecheck, lint, build, audit
- [ ] Error monitoring configured (for example Sentry) before public launch

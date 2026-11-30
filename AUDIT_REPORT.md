# PrepForge Audit Report

Audit of `vartika6451/PrepForge`, 2026-11-29. Work branch: `prepforge-overhaul`.

Related documents:
- `SECURITY_AUDIT.md`: security findings S-01 to S-25.
- `BUGS_AND_FIXES.md`: functional bugs B-01 to B-12.
- `ARCHITECTURE.md`: how the system fits together.
- `IMPROVEMENT_ROADMAP.md`: what remains, in priority order.

## 1. Repository state found

| Branch | Last commit | Contents |
|---|---|---|
| `main` | 2026-10-12 | `README.md` only |
| `imp-d` | 2026-10-19 "redesign" | Grey/rust UI, web-dev practice mode (localStorage), interview rounds, insights. No auth |
| `vartika` | 2026-10-17 "build home page" | Custom auth (bcrypt + JWT), Postgres schema, 31 API routes, dashboard, calendar, planner, analytics, settings, onboarding. Dark navy UI |

Both branches split from `02373b4` and differ in 120 files. The work branch merges them. See `BUGS_AND_FIXES.md` B-01.

## 2. Technology stack found

| Area | In use | Notes |
|---|---|---|
| Framework | Next.js 16.4 App Router, React 19.3, TypeScript (`strict: true`) | No `loading.tsx` or `error.tsx` anywhere |
| Styling | Tailwind CSS 4, lucide-react | No component library. There is no shadcn/ui |
| Data (runtime) | `pg` Pool, raw parameterized SQL | `src/lib/db` |
| Auth | bcryptjs + jose JWT in an HttpOnly cookie | Custom, not Supabase Auth |
| Validation | zod in 9 route files | Gaps fixed in S-11 |
| Content | Typed TS modules in `src/data` | Rendered by server components |
| Tests / CI | None | Added: Node test runner and a GitHub Actions workflow |

**Dependencies never imported in `src`:**
- `@supabase/supabase-js`
- `recharts`
- `react-hook-form`
- `@hookform/resolvers`
- `tsx` was referenced by no script. It is now used by `npm run db:seed`.

They are **not removed yet**. Changing `package.json` requires regenerating `package-lock.json`, and the audit environment had no registry access.

## 3. Routes

28 pages, 31 API route handlers, one root layout and `not-found.tsx`. A static check of every internal `href` and `router.push` found no broken links.

| Group | Routes | Rendering |
|---|---|---|
| Public content | `/`, `/dsa-patterns[/slug]`, `/roadmaps[/slug]`, `/interview-questions[/tech/slug]`, `/projects[/slug]`, `/developer/**` | Server components |
| Auth | `/login`, `/signup`, `/forgot-password`, `/reset-password` | Client |
| Private | `/dashboard`, `/calendar`, `/planner`, `/analytics`, `/revisions`, `/settings`, `/onboarding` | Client, now gated by `src/proxy.ts` |
| Mixed | `/core-cs` | Client, public with progress for signed-in users |

## 4. Content inventory (`src/data`)

| Content | Count | Notes |
|---|---|---|
| DSA patterns | 22 | All 22 brief categories, each with explanation, recognition clues, when to use it and important concepts. Legacy slugs `arrays-and-hashing`, `stacks-and-queues`, `trees-and-bst`, `graphs-and-traversal`, `union-find`, `fast-and-slow-pointers`, `intervals` and `topological-sorting` redirect (308) to `hashing`, `stacks`, `trees`, `graphs`, `disjoint-set-union`, `two-pointers`, `arrays-and-strings` and `graphs`. `fast-and-slow-pointers`, `intervals` and `topological-sorting` are not in the brief list, so they were merged rather than kept as extra patterns. Their questions are tagged with the new homes |
| DSA questions | 134 | All LeetCode, unique ids, slugs and URLs. 3 to 9 per pattern; a question can belong to several patterns. Every slug and difficulty was verified against doocs/leetcode (see `IMPROVEMENT_ROADMAP.md`). The `Platform` type allows HackerRank and Codeforces, but there is no verified data for them |
| Interview categories | 18 | JavaScript, Node.js, React, Next.js, SQL, System Design, Java, TypeScript, Express, Python, FastAPI, DBMS, Operating Systems, Computer Networks, OOP, REST APIs, Authentication, HR Questions (`src/data/interview-categories.ts`) |
| Interview questions | 74 | Per category: JavaScript 5, SQL 5, the other 16 categories 4 each. 13 original plus 61 added in stage 2 (`iq-*` ids, own wording, no URLs) |
| Web-dev practice questions | 36 | 6 topics |
| Core CS / SQL questions | 11 | |
| Projects | 24 | 16 original plus 8 added in stage 2. By lab category: Full-stack 5, Frontend 4, Developer tools 4, Backend 3, Database 3, SaaS 3, Cloud 2. Each has tech stack, expected outcome, deployment checklist and milestones |
| Roadmaps | 4 + 6 | 4 legacy career tracks (full-stack, frontend, backend, DSA) plus 6 skill roadmaps in `src/data/dev-roadmaps.ts`: frontend (8 topics), backend (7), programming (6), database (7), devops-cloud (6), computer-science (6). Level tabs, assignments, interview questions and project links per topic. No paid courses are listed because none could be verified |
| Database tables | 18 | users, profiles, user_preferences, preparation_plans, tasks, task_completions, study_sessions, questions, user_question_progress, bookmarks (legacy, no longer written), revision_schedules, daily_activity, notifications, user_bookmarks, user_notes, user_roadmap_progress, user_project_progress, user_project_milestones. Migrations 0001 to 0003 |
| Resources | 16 free, 5 paid | 47 URLs, all `https://`, no placeholders. Liveness not checked (no network) |

## 5. Findings by area

Severity uses Critical, High, Medium, Low. "Fixed" means changed on this branch.

### Security
See `SECURITY_AUDIT.md`. There were 1 Critical, 2 High and 10 Medium issues. All Critical and High issues are fixed. Open items are S-21 (verification part), S-22 to S-25.

### Correctness
See `BUGS_AND_FIXES.md`. The two Critical problems are B-01 (the split branches) and B-02 (the schema never applied and the catalogue never seeded). Both are fixed.

### Duplication and architecture

| # | Severity | Location | Issue | Status |
|---|---|---|---|---|
| A-1 | Medium | `src/lib/web-dev-progress.ts` vs `/api/questions/*` | Two progress, bookmark and revision systems (B-07) | Open |
| A-2 | Medium | `/revisions` vs `/developer/revision`; `/analytics` vs `/developer/progress`; `/interview-questions` vs `/developer/interview` vs `/core-cs` | Overlapping pages built on the two systems | Partly fixed: the pages stay separate (different data stores) but the developer hub, revision and progress pages now share the design system and cross-link to the related pages. Merging needs the single progress store (A-1, stage 2) |
| A-3 | Low | `dashboard`, `calendar`, `planner` pages | Each has its own copy of the add-task form state and fetch logic | Fixed: shared `components/tasks/TaskForm.tsx` and `hooks/useTaskForm.ts` used by all three pages |
| A-4 | Low | `prisma/` | Unused second schema (B-10) | Fixed: Prisma removed |
| A-5 | Low | `/api/search` vs `SearchModal` | The API route exists, but the modal searches an in-bundle copy of all data | Fixed: the modal calls `GET /api/search?q=` (see P-1) |

### Performance

| # | Severity | Location | Issue | Status |
|---|---|---|---|---|
| P-1 | Medium | `SearchModal.tsx` → `@/lib/data` | The Header, rendered on every page, pulls about 140 KB of raw content data into the client bundle | Fixed: `SearchModal` no longer imports `@/lib/data`. It sends a debounced (200 ms) request to `/api/search` with an `AbortController`, and shows loading, empty and error states. The route is public and not rate limited |
| P-2 | Medium | `components/web-dev/*` | Client components import all web-dev question files, about 221 KB raw | Mostly fixed: no client component imports the question files any more. The server pages pass props instead: summaries (id, slug, title, summary, topic, mode, difficulty) to `/developer/progress` and `/developer/revision`, and full question objects to `/developer` (hub, plus a precomputed featured question per mode) and `/developer/interview`, and the single question to the practice page. Remaining: the hub and interview routes still serialize the full question set into the page payload. Slimming the hub list to summaries and loading one question per route is stage 2 work |
| P-3 | Low | `dashboard`, `calendar`, `onboarding`, `core-cs` pages | Large monolithic client pages of 22-28 KB each, with no code splitting | Open: not changed in this stage. Splitting these pages with `next/dynamic` is a stage 2 item |
| P-4 | Low | All private pages | No `loading.tsx`. The list components fetch progress with no loading or error state | Partly fixed: root `loading.tsx`, `error.tsx`, `global-error.tsx` and `not-found.tsx` added. Client pages use `Skeleton` and `StateMessage` for loading and error states. No per-route `loading.tsx` |
| P-5 | Low | `api/auth/me` | Ran two sequential profile queries | Fixed (parallel) |

### Accessibility

| # | Severity | Location | Issue | Status |
|---|---|---|---|---|
| X-1 | Medium | `InterviewDirectory.tsx:312-375` | `<button>` nested inside `<Link>`, which is invalid interactive nesting | Fixed |
| X-2 | Medium | `SearchModal.tsx` | No dialog role, no labels, no Escape handling | Fixed (role, labels, Escape, Tab focus trap, focus restored to the opener on close) |
| X-3 | Medium | Whole app | Zero `focus-visible` styles. Zero `prefers-reduced-motion` handling across about 358 transition and animation uses | Fixed: global `focus-visible` ring and a `prefers-reduced-motion` block in `globals.css` |
| X-4 | Medium | 181 buttons, 34 `aria-label`s | Many icon-only buttons are unlabelled | Mostly fixed: labels added on the audited pages (65 `aria-label` attributes now, from 34). Not re-audited exhaustively across all 190 buttons |
| X-5 | Low | `PatternDirectory`, `InterviewDirectory`, `ProjectDirectory` | Search and filter inputs have no label | Fixed |
| X-6 | Low | `Header.tsx` user menu | No `aria-expanded` or `aria-haspopup` | Fixed: user menu and notifications button have `aria-expanded`, `aria-haspopup`, `aria-controls`. Escape closes and returns focus to the trigger. The mobile menu toggle has `aria-expanded` |
| X-7 | Low | Add-task modals in `dashboard` and `calendar` | No dialog semantics | Fixed: shared `ui/Modal.tsx` with `role="dialog"`, focus trap, Escape and focus restore |

### Visual consistency

| # | Severity | Location | Issue | Status |
|---|---|---|---|---|
| V-1 | Medium | dashboard (116), calendar (81), onboarding (80), core-cs (76), settings (64), planner (60), analytics (52), revisions (49), signup (45), login (29), reset (20), forgot (17), `PatternQuestionsList` (30), `InterviewDirectory` (26) | Pages from `vartika` still use the dark navy/slate palette. Counts are palette-class occurrences. On the grey/rust shell, they look like a different product | Fixed for all listed pages. A grep finds no remaining slate, navy or zinc palette classes in `src` |
| V-2 | Low | `globals.css` `.light` block | The white/orange "light" theme conflicts with the brand palette and is reachable through the theme toggle in settings | Fixed: `.light` now remaps to a lighter grey/rust variant; toggle kept |

### Content claims

| # | Severity | Location | Issue | Status |
|---|---|---|---|---|
| C-1 | Low | `src/app/page.tsx` stats block | Static marketing numbers ("16+ projects", "9 tech deep dives") that are not derived from data | Fixed: the landing page stats are computed from the data layer |
| UI-1 | Medium | Muddy palette (canvas #AAA7A3, surfaces #CFCCC6/#BBB7B0, mauve nav #A59B9F) and low contrast for small accent text and placeholders | Fixed in the UI enhancement round 1. Canvas #E3E0DA, surface #F3F1EC, surface-secondary and nav #EAE7E1, border #CFCAC2, body #3F3B37, accent #A34823, accent-muted #EBD5C8. Measured WCAG ratios (canvas / surface / surface-secondary): heading 11.48 / 13.39 / 12.25, body 8.42 / 9.83 / 8.99, accent 4.54 / 5.30 / 4.85, accent-hover 5.59 / 6.52 / 5.97, white on accent 5.99, white on accent-hover 7.36. Status text on canvas: success 6.92, warning 6.89, danger 7.61, info 7.86 (all higher on surfaces). Placeholders and helper text use `text-body/80` (5.03 on canvas, 5.61 on surface); `text-body/70` was removed. `tests/unit/contrast.test.ts` now reads every hex from `globals.css`. Accent (not accent-hover) on accent-muted is 4.24, so use `text-accent-hover` on that fill | Fixed |
| UI-2 | Medium | `/dsa-patterns` | A 3,500px wall of 22 near-identical tall cards, each with a "Pattern #NN" label, level badge, category chip and 3-line description, under a heavy filter card | Fixed: patterns are grouped by category (Core, Data Structure, Advanced) as compact cards with name, 2-line description, problem count and a level dot. The "Pattern #NN" label is removed. Progress bar appears only for signed-in users with real solved data. The filter bar is a light row with the same search and filters |
| UI-3 | Low | Dashboard | Daily goal read "0h 0mof 3h 0m", the DSA card showed "E: 1 M: 0 H: 0", and the empty states were large dashed boxes | Fixed: explicit space in the goal text, "Easy 1 · Medium 0 · Hard 0", and the empty states for tasks, progress and continue learning are one-line rows with an action |
| UI-4 | Medium | Roadmap detail | The topic checkbox was a 16px native control with a faint checked state, "Free" chips were low contrast green on grey, and the hero card had extra padding | Fixed: 20px checkbox with a strong border and rust fill with a white check when done, Free and Paid chips use status text on the surface colour (AA), and the hero uses medium padding and tighter spacing |

## 6. What was changed in this pass

The details are in the two linked documents. In short:
- Merged the branches.
- Fixed every Critical and High security issue and most Medium ones.
- Made the database bootstrappable.
- Fixed the client-side timezone bug and the hardcoded dates.
- Wired the search shortcut.
- Added security unit tests, `.env.example` and CI.

The UI redesign and new feature modules from the brief are **not** done. See `IMPROVEMENT_ROADMAP.md`.

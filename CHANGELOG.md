# Changelog

Plain-language list of what changed. Newest first.

## Stage 1: UI redesign and structure cleanup (branch `prepforge-phase2`)

- New design system: shared Button, Card, Input, Select, Textarea, Field, Badge, Tabs, Section, PageHeader and more, built on the colour tokens in `globals.css`.
- Redesigned header, footer and landing page. The landing page numbers now come from the real data.
- Redesigned DSA patterns, roadmaps, project lab, interview questions, developer hub and core CS pages.
- Restyled login, signup, password reset and error pages, and the signed-in pages (dashboard, calendar, planner, settings, analytics, revisions).
- Page titles and descriptions for pages that had none. Sitemap now lists core CS, and robots blocks signed-in routes.
- Dashboard, calendar and planner now share one task form.
- Faster pages: search no longer ships all content data to every page. It asks the server as you type. The web-dev progress and revision screens no longer receive the full question set. The hub (`/developer`) and interview round (`/developer/interview`) still receive full question objects.
- Search shows loading, empty and error messages.

Not done yet (stage 2): new database tables, roadmap tracking, more interview prep content, project lab tracking, calendar features (weekly view, recurring tasks), bookmarks for all content types, dashboard analytics, an email provider for password reset, and code splitting of the large signed-in pages.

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

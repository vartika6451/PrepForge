# PrepForge — Developer Learning & Interview Preparation Platform

> **Tagline:** Learn. Practice. Build.  
> **Mission:** A centralized developer preparation platform that curates high-quality learning resources, 22 DSA problem-solving patterns, full-stack technology masterclasses, in-depth technical interview questions, portfolio-worthy project blueprints, and structured career roadmaps.

---

## 🚀 Overview

PrepForge is engineered as a developer tool designed to bridge the gap between algorithmic problem-solving and real-world software engineering:

1. **22 DSA Patterns Directory**: Master problem-solving patterns (Two Pointers, Sliding Window, Monotonic Stacks, DP, etc.) with recognition clues, algorithmic approaches, pitfalls, and curated genuine problem links to LeetCode and other platforms.
2. **Developer Hub (9 Technologies)**: Deep dive into JavaScript, TypeScript, React, Next.js, Node.js, Express, PostgreSQL, Git, and System Design with staged roadmaps, free official docs, verified paid courses, interview questions, and real projects.
3. **Interview Preparation**: Searchable question directory with original explanations, execution sequence walkthroughs, output predictions, and practical code examples.
4. **Project Lab (16 Blueprints)**: Real software projects with phased implementation milestones, tech stack decisions, skills learned, and official documentation reference links.
5. **Structured Roadmaps**: 4 comprehensive tracks (Full-Stack Engineer, Frontend Specialist, Backend & Systems, DSA Mastery) linking patterns, technologies, and projects.
6. **Global Search**: Instant keyboard-driven command palette (`⌘K` / `Ctrl+K`) searching across patterns, questions, technologies, and projects.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router with React Server Components & Streaming SSR)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4 & Lucide Icons
- **Data Architecture**: Strongly typed local seed data repository with PostgreSQL (raw SQL via `pg`)
- **Validation**: Zod schema validation
- **Deployment**: Vercel & Node.js

---

## 📂 Project Architecture

```
PrepForge/
├── db/migrations/           # SQL migrations (the real schema)
├── scripts/                 # db-migrate and question seeding scripts
├── public/                  # Static assets & icons
├── src/
│   ├── app/
│   │   ├── api/search/      # Global search API route handler
│   │   ├── developer/       # Developer Hub directory & [slug] masterclass pages
│   │   ├── dsa-patterns/    # DSA Patterns directory & [slug] pattern deep dives
│   │   ├── interview-questions/ # Technical interview questions & [techSlug]/[slug] pages
│   │   ├── projects/        # Project Lab directory & [slug] project blueprints
│   │   ├── roadmaps/        # Career roadmaps & [slug] interactive timelines
│   │   ├── globals.css      # Design system variables, charcoal theme & styling
│   │   ├── layout.tsx       # Root layout with Header, Footer, and fonts
│   │   ├── page.tsx         # Homepage with Hero, live console, and previews
│   │   ├── not-found.tsx    # 404 handler
│   │   ├── robots.ts        # SEO robots.txt
│   │   └── sitemap.ts       # Dynamic sitemap generator
│   ├── components/
│   │   ├── dsa/             # PatternDirectory & PatternQuestionsList
│   │   ├── interview/       # InterviewDirectory client filter
│   │   ├── layout/          # Header, Footer, and SearchModal (⌘K)
│   │   ├── projects/        # ProjectDirectory client filter
│   │   └── ui/              # DifficultyBadge, PlatformBadge, CodeBlock, InteractiveConsole
│   ├── data/                # Strongly typed seed datasets
│   │   ├── patterns.ts      # 22 algorithmic patterns with recognition clues & pitfalls
│   │   ├── questions.ts     # Verified LeetCode problem links with editorial notes
│   │   ├── technologies.ts  # 9 full-stack technology entities
│   │   ├── resources.ts     # Curated free docs and verified paid course listings
│   │   ├── interview-questions.ts # In-depth technical interview questions
│   │   ├── projects.ts      # 16 production-grade project blueprints
│   │   └── roadmaps.ts      # 4 multi-stage career roadmaps
│   ├── lib/
│   │   ├── data/index.ts    # Centralized data access layer & search logic
│   │   └── utils.ts         # Formatting and Tailwind merge helpers
│   └── types/
│       └── index.ts         # TypeScript entity interfaces and contracts
├── .env.example             # Example environment configuration
├── package.json
└── tsconfig.json
```

---

## ⚡ Quickstart & Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Full-Stack Application
Because PrepForge is built on Next.js App Router, both frontend UI and backend server routines execute seamlessly together:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build
Verify TypeScript compilation and static page generation:

```bash
npm run build
npm run start
```

---

## Database & Environment Setup

Public content pages (DSA patterns, roadmaps, interview questions, projects) render from the typed data in `src/data/` and work without a database. **Accounts, tasks, progress, bookmarks, the dashboard and the calendar require PostgreSQL** through the `pg` client in `src/lib/db`.

1. Copy the environment template and fill in values (see comments in the file):
   ```bash
   cp .env.example .env.local
   ```
   `DATABASE_URL` and `AUTH_SECRET` (32+ characters, e.g. `openssl rand -base64 48`) are required. The app refuses to sign sessions without `AUTH_SECRET`. `RESEND_API_KEY` and `EMAIL_FROM` (both) enable password reset emails through Resend; without them development prints the reset link to the server console and production sends nothing.
2. Apply the versioned migrations in `db/migrations/` (idempotent, tracked in `schema_migrations`):
   ```bash
   npm run db:migrate
   ```
3. Load the question catalogue into the `questions` table (required for progress, bookmarks and revisions):
   ```bash
   npm run db:seed
   ```

The database layer is raw SQL via `pg`; see `ARCHITECTURE.md`.

### Checks
```bash
npm run test:unit   # security unit tests (Node built-in test runner)
npm run typecheck
npm run lint
npm run build
```

See `SECURITY_AUDIT.md`, `AUDIT_REPORT.md` and `IMPROVEMENT_ROADMAP.md` for the current state of the project.

---

## 🔍 Features & Interaction Guide

- **Global Search (`⌘K` / `Ctrl+K`)**: Press `⌘K` or click the search control in the header to search across all patterns, questions, technologies, and projects in real time.
- **Pattern Recognition**: Each pattern detail page specifies exact recognition clues to help you identify when to apply the pattern during real interviews.
- **Genuine Problem Links**: External DSA problem links open genuine problem URLs on LeetCode/HackerRank safely in a new tab (`rel="noopener noreferrer"`).
- **Skill roadmaps**: six roadmaps with level tabs, topic checklists and progress that is saved to your account.
- **Interview prep**: 18 categories and 74 questions with revised status.
- **Project Lab**: 24 projects with save, start, milestones and notes.
- **Calendar and planner**: month and week views, editable and recurring tasks, missed-task tracking.
- **Bookmarks and notes**: save resources, projects and questions, with private notes.
- **Dashboard and analytics**: streaks, consistency, distribution and progress from your real activity.
- **Phased Project Blueprints**: Each project details a real-world problem statement, core features checklist, phased implementation milestones, and official documentation links.

---

## 🚀 Deployment

The project is structured for 1-click deployment on [Vercel](https://vercel.com):

1. Push your changes to GitHub on the `vartika` branch:
   ```bash
   git push origin vartika
   ```
2. Import the repository into the Vercel dashboard.
3. Configure `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL` and, for password reset emails, `RESEND_API_KEY` and `EMAIL_FROM`.
4. Against the production database run `npm run db:migrate`, then `npm run db:seed` again (it is idempotent and loads new catalogue questions). Repeat after every release that adds migrations or questions.
5. Deploy!

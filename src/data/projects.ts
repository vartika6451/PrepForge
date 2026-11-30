import type { Project, ProjectInput } from "@/types";

const PROJECT_INPUTS: ProjectInput[] = [
  // 1. JavaScript
  {
    id: "proj-1",
    slug: "custom-kanban-board-engine",
    title: "Vanilla Drag-and-Drop Task Engine",
    description: "Build an accessible, keyboard-navigable Kanban workflow board with native HTML5 Drag and Drop API and zero third-party dependencies.",
    difficulty: "Beginner",
    category: "JavaScript",
    labCategory: "Frontend",
    technologySlugs: ["javascript"],
    techStack: ["JavaScript", "HTML5 Drag and Drop", "localStorage", "WAI-ARIA"],
    problemSolved: "Enables developers to grasp complex DOM events, coordinate tracking, event delegation, and persistent localStorage state without UI framework abstractions.",
    coreFeatures: [
      "Custom drag handles and drag preview animations using native DragEvent",
      "Dynamic column reordering and card sorting with drop boundary indicators",
      "Full keyboard navigation support (Space to pick up, Arrow keys to reposition, Enter to drop)",
      "Instant state persistence with localStorage serialization and schema migration"
    ],
    milestones: [
      {
        phase: "Phase 1: Foundation",
        title: "DOM Structure and Semantic Markup",
        tasks: ["Build accessible column layout", "Implement card template rendering", "Set up persistent storage helper"]
      },
      {
        phase: "Phase 2: Drag Logic",
        title: "Native Drag and Drop Pipeline",
        tasks: ["Handle dragstart, dragover, dragleave, and drop events", "Calculate dynamic insertion indices", "Add CSS dropzone indicator states"]
      },
      {
        phase: "Phase 3: Accessibility & Polish",
        title: "Keyboard Operability & State Sync",
        tasks: ["Implement WAI-ARIA live regions for screen readers", "Support full keyboard movement", "Add export/import JSON capability"]
      }
    ],
    skillsLearned: ["HTML5 Drag & Drop API", "DOM manipulation & event delegation", "WAI-ARIA accessibility", "Client-side state synchronization"],
    stretchGoals: ["Undo/Redo command stack with Ctrl+Z", "Column color coding and task search filter"],
    expectedOutcome: "A keyboard-operable board that survives reloads, with a documented storage schema and a short accessibility test log you can show in an interview.",
    deploymentChecklist: [
      "Bundle and minify the script, and confirm the board works with JavaScript errors surfaced in the console",
      "Run a keyboard-only and screen reader pass and record the results",
      "Deploy to static hosting (GitHub Pages, Netlify or Vercel) over HTTPS",
      "Add a README with a demo GIF, storage schema and known limitations"
    ],
    referenceLinks: [
      { title: "MDN HTML Drag and Drop API", url: "https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API" },
      { title: "W3C ARIA Authoring Practices Guide (APG)", url: "https://www.w3.org/WAI/ARIA/apg/" }
    ]
  },

  // 2. JavaScript / DOM
  {
    id: "proj-2",
    slug: "browser-audio-visualizer-dsp",
    title: "Web Audio Synthesizer & Spectrum Visualizer",
    description: "An in-browser digital audio workstation featuring waveform synthesis, biquad filter nodes, and a 60fps Canvas audio spectrum analyzer.",
    difficulty: "Intermediate",
    category: "JavaScript",
    labCategory: "Frontend",
    technologySlugs: ["javascript"],
    techStack: ["JavaScript", "Web Audio API", "Canvas 2D", "Web Audio AnalyserNode"],
    problemSolved: "Teaches digital signal processing fundamentals, Web Audio API graph connections, and high-performance Canvas 2D rendering loops.",
    coreFeatures: [
      "Multi-waveform oscillator (sine, square, sawtooth, triangle) with pitch control",
      "Real-time Fast Fourier Transform (FFT) frequency spectrum analyzer via AnalyserNode",
      "Lowpass and highpass biquad filters with dynamic resonance adjustment",
      "Interactive piano keyboard supporting both mouse clicks and PC keyboard keys"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Audio Graph Setup",
        tasks: ["Initialize AudioContext on user gesture", "Connect Oscillator -> GainNode -> Destination", "Implement start/stop frequency triggers"]
      },
      {
        phase: "Phase 2",
        title: "DSP & Filters",
        tasks: ["Attach BiquadFilterNode to graph", "Wire interactive slider controls", "Implement ADSR envelope attack/decay curves"]
      },
      {
        phase: "Phase 3",
        title: "Canvas Visualization",
        tasks: ["Connect AnalyserNode with 2048 FFT size", "Implement requestAnimationFrame render loop", "Draw gradient frequency bar spectrum"]
      }
    ],
    skillsLearned: ["Web Audio API graph nodes", "requestAnimationFrame rendering", "Canvas 2D context drawing", "Digital signal frequency analysis"],
    stretchGoals: ["Microphone input mode with pitch detection", "Record and download audio as WAV buffer"],
    expectedOutcome: "A synthesizer that stays near 60fps while rendering a live spectrum, plus notes on audio graph design and autoplay policy handling.",
    deploymentChecklist: [
      "Resume the AudioContext only after a user gesture",
      "Profile the render loop and confirm no layout work happens per frame",
      "Test on a second browser and a touch device",
      "Deploy as a static site over HTTPS and add a demo link to the README"
    ],
    referenceLinks: [
      { title: "MDN Web Audio API", url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API" }
    ]
  },

  // 3. TypeScript
  {
    id: "proj-3",
    slug: "type-safe-rest-client-generator",
    title: "Type-Safe Schema Validator & REST Client SDK",
    description: "A lightweight TypeScript library that converts OpenAPI or JSON schemas into runtime-validated, fully typed HTTP clients.",
    difficulty: "Intermediate",
    category: "TypeScript",
    labCategory: "Developer tools",
    technologySlugs: ["typescript"],
    techStack: ["TypeScript", "OpenAPI", "Node.js", "Vitest"],
    problemSolved: "Eliminates runtime contract mismatches between backend microservices and frontend client SDKs using compile-time inference and Zod schemas.",
    coreFeatures: [
      "Generic HTTP client with compile-time query params and response body inference",
      "Automatic runtime validation against Zod schemas on inbound payloads",
      "Custom interceptor middleware pipeline for Bearer auth and telemetry",
      "Detailed typed error hierarchies (NetworkError, ValidationError, ApiError)"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Generic Type Architecture",
        tasks: ["Define EndpointDefinition interface with generics", "Implement request typing for Path, Query, and Body", "Create strict TypeScript build target"]
      },
      {
        phase: "Phase 2",
        title: "Fetch Wrapper & Middleware",
        tasks: ["Implement native fetch wrapper with retries", "Build middleware interceptor chain", "Handle JSON parsing with safety bounds"]
      },
      {
        phase: "Phase 3",
        title: "Zod Schema Integration & Packaging",
        tasks: ["Wire Zod safeParse to HTTP responses", "Return Discriminated Union Result<T, E>", "Publish as dual ESM/CJS npm package"]
      }
    ],
    skillsLearned: ["Advanced TypeScript Generics", "Type Narrowing & Conditional Types", "Zod Schema Validation", "NPM package structure"],
    stretchGoals: ["Automatic TypeScript declaration generation from Swagger JSON", "Exponential backoff retry policy"],
    expectedOutcome: "A published-quality generator that turns an API description into typed client code, with type-level tests proving the inference works.",
    deploymentChecklist: [
      "Add type-level tests for generated output",
      "Publish a versioned package to a registry or tag a GitHub release",
      "Document the supported OpenAPI features and the unsupported ones",
      "Run the generator in CI against a sample spec to catch regressions"
    ],
    referenceLinks: [
      { title: "TypeScript Handbook Generics", url: "https://www.typescriptlang.org/docs/handbook/2/generics.html" },
      { title: "Zod Documentation", url: "https://zod.dev" }
    ]
  },

  // 4. React
  {
    id: "proj-4",
    slug: "design-system-component-library",
    title: "Accessible UI Design System with Radix Primitives",
    description: "An enterprise-grade component library including Dialog, Select, Accordion, and Data Table built with Tailwind and keyboard-first accessibility.",
    difficulty: "Intermediate",
    category: "React",
    labCategory: "Frontend",
    technologySlugs: ["react", "typescript"],
    techStack: ["React", "TypeScript", "Storybook", "CSS variables", "Testing Library"],
    problemSolved: "Solves common accessibility issues, focus-trapping bugs, and styling inconsistencies across multi-team engineering organizations.",
    coreFeatures: [
      "Compound component patterns (Dialog.Root, Dialog.Trigger, Dialog.Content)",
      "Strict WAI-ARIA compliance: focus trapping, Escape dismissal, and arrow key traversal",
      "Virtual scrolling support for rendering 10,000+ row data tables without lag",
      "Comprehensive Storybook documentation and automated interaction tests"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Tokens and Core Elements",
        tasks: ["Establish design tokens (colors, spacing, typography)", "Build polymorphic Button, Badge, and Input components", "Configure Storybook and Tailwind"]
      },
      {
        phase: "Phase 2",
        title: "Complex Modal & Dropdown Primitives",
        tasks: ["Implement React Portal mounting", "Build useFocusTrap and useClickOutside custom hooks", "Construct compound Modal and Dropdown"]
      },
      {
        phase: "Phase 3",
        title: "Data Table with Virtualization",
        tasks: ["Build sorting, multi-column filtering, and pagination", "Integrate lightweight virtualization row windowing", "Write axe-core automated a11y tests"]
      }
    ],
    skillsLearned: ["Compound Components pattern", "React Portals & Focus Trapping", "Radix UI Primitives", "Automated Accessibility Auditing"],
    stretchGoals: ["Animated transitions with Framer Motion", "Figma token synchronization CLI"],
    expectedOutcome: "A small, documented component library with themeable tokens and accessibility tests per component, usable in a second app.",
    deploymentChecklist: [
      "Run axe or equivalent checks against every story",
      "Publish the Storybook as a static site",
      "Version the package and write a changelog",
      "Consume the library from a separate demo app to prove the public API"
    ],
    referenceLinks: [
      { title: "React Dev Documentation", url: "https://react.dev" },
      { title: "Radix UI Primitives", url: "https://www.radix-ui.com/primitives" }
    ]
  },

  // 5. Next.js
  {
    id: "proj-5",
    slug: "headless-documentation-engine",
    title: "Next.js Full-Stack Developer Documentation Engine",
    description: "A documentation platform featuring MDX compilation, syntax highlighting, Algolia-style instant search, and dynamic OG card generation.",
    difficulty: "Intermediate",
    category: "Next.js",
    labCategory: "Developer tools",
    technologySlugs: ["nextjs", "react", "typescript"],
    techStack: ["Next.js", "MDX", "TypeScript", "Static generation"],
    problemSolved: "Provides a high-performance content platform that loads instantaneously, generates automatic Table of Contents, and achieves 100/100 Lighthouse SEO.",
    coreFeatures: [
      "App Router with static generation (SSG) and Incremental Static Regeneration (ISR)",
      "MDX processing with syntax highlighting (Shiki), copy buttons, and code sandboxes",
      "Automated heading hierarchy extraction for interactive table of contents",
      "Edge-based Open Graph image generator via @vercel/og"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Content Pipeline",
        tasks: ["Set up filesystem-based MDX loader with gray-matter", "Configure Shiki dual-theme syntax highlighting", "Generate static params for documentation paths"]
      },
      {
        phase: "Phase 2",
        title: "Navigation & Search UI",
        tasks: ["Build sidebar with nested collapsible categories", "Create client-side fuzzy search indexing", "Implement active scroll spy for Table of Contents"]
      },
      {
        phase: "Phase 3",
        title: "SEO & Edge Dynamic OG",
        tasks: ["Implement Next.js Metadata API and canonical tags", "Build dynamic edge route for social banner generation", "Audit Lighthouse Performance & Accessibility"]
      }
    ],
    skillsLearned: ["Next.js App Router conventions", "MDX & Abstract Syntax Tree (rehype/remark)", "Edge runtime OG image generation", "SEO and Structured Data"],
    stretchGoals: ["Feedback widget with GitHub Discussions integration", "Multi-version documentation switching"],
    expectedOutcome: "A docs site generated from content files with search, navigation and metadata, deployable as static output.",
    deploymentChecklist: [
      "Verify every page has a unique title and description",
      "Generate a sitemap and check for broken internal links in CI",
      "Deploy to a host with preview deployments",
      "Measure Core Web Vitals on a representative page"
    ],
    referenceLinks: [
      { title: "Next.js App Router Docs", url: "https://nextjs.org/docs" },
      { title: "Shiki Syntax Highlighter", url: "https://shiki.style" }
    ]
  },

  // 6. Node.js
  {
    id: "proj-6",
    slug: "realtime-log-aggregator-cli",
    title: "High-Throughput Log Aggregator & Streaming CLI",
    description: "A streaming log ingestion daemon built with Node.js Streams, readline buffers, and WebSocket push for real-time log monitoring.",
    difficulty: "Advanced",
    category: "Node.js",
    labCategory: "Developer tools",
    technologySlugs: ["nodejs", "typescript"],
    techStack: ["Node.js", "Streams", "TypeScript", "CLI"],
    problemSolved: "Handles massive server log files without out-of-memory errors by utilizing backpressure-safe Node.js streams and worker thread filtering.",
    coreFeatures: [
      "Zero-copy chunked file ingestion via fs.createReadStream with regulated backpressure",
      "Worker Thread pool for non-blocking regex filtering and JSON log parsing",
      "WebSocket server broadcasting parsed log lines to connected dashboard clients",
      "Interactive terminal UI built with Blessed / Ink displaying real-time metrics"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Stream Pipeline",
        tasks: ["Create custom Transform stream for log parsing", "Implement backpressure check with highWaterMark regulation", "Handle abrupt file termination and rotation"]
      },
      {
        phase: "Phase 2",
        title: "Worker Threads & Concurrency",
        tasks: ["Spawn Worker Thread pool for heavy regex parsing", "Implement thread task queue and message dispatching", "Benchmark throughput against single-threaded parsing"]
      },
      {
        phase: "Phase 3",
        title: "Streaming Server & CLI Output",
        tasks: ["Build WebSocket broadcaster with client subscription filters", "Implement terminal dashboard showing RPS and error rate", "Add integration tests with mock log generators"]
      }
    ],
    skillsLearned: ["Node.js Streams & Pipeline API", "Handling Stream Backpressure", "worker_threads multithreading", "WebSockets and binary protocols"],
    stretchGoals: ["Log compaction and gzip archive rotation", "Prometheus metrics exporter endpoint"],
    expectedOutcome: "A CLI that tails and filters multiple log sources with bounded memory, with a benchmark against a large file.",
    deploymentChecklist: [
      "Package the CLI with a bin entry and test it through npx on a clean machine",
      "Document exit codes and flags in --help",
      "Test with a file larger than memory limits to confirm streaming behavior",
      "Tag a release with a changelog"
    ],
    referenceLinks: [
      { title: "Node.js Streams Documentation", url: "https://nodejs.org/api/stream.html" },
      { title: "Node.js Worker Threads", url: "https://nodejs.org/api/worker_threads.html" }
    ]
  },

  // 7. Express.js & Node.js
  {
    id: "proj-7",
    slug: "scalable-rest-api-with-jwt-rbac",
    title: "Enterprise REST API with Role-Based Access Control",
    description: "A production-ready Express API with JWT refresh token rotation, Zod request validation, rate limiting, and structured logging.",
    difficulty: "Intermediate",
    category: "Node.js",
    labCategory: "Backend",
    technologySlugs: ["express", "nodejs", "postgresql"],
    techStack: ["Node.js", "Express", "PostgreSQL", "JWT", "Zod"],
    problemSolved: "Demonstrates secure backend architecture, mitigating common OWASP vulnerabilities like CSRF, XSS, broken object level authorization, and token theft.",
    coreFeatures: [
      "Access token (short-lived) and Refresh token (httpOnly cookie) rotation with family revocation",
      "Granular RBAC middleware (Admin, Editor, Member) with declarative route guards",
      "Zod middleware validating req.body, req.query, and req.params with descriptive errors",
      "Centralized error handling with RFC 7807 Problem Details response formatting"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Authentication & Cryptography",
        tasks: ["Implement Argon2 password hashing", "Set up JWT sign/verify with RSA or HMAC secrets", "Build refresh token rotation with database tracking"]
      },
      {
        phase: "Phase 2",
        title: "Middleware Pipeline & Validation",
        tasks: ["Build generic validateRequest(schema) middleware", "Configure Helmet, CORS, and express-rate-limit", "Implement role-based authorization decorator"]
      },
      {
        phase: "Phase 3",
        title: "Persistence & Logging",
        tasks: ["Connect Prisma with PostgreSQL connection pooling", "Set up Winston/Pino structured JSON logger with correlation IDs", "Write end-to-end Supertest test suite"]
      }
    ],
    skillsLearned: ["JWT Refresh Token Rotation", "Role-Based Access Control (RBAC)", "Express Middleware Pipelines", "OWASP Security Hardening"],
    stretchGoals: ["OAuth2 GitHub & Google social sign-in integration", "Audit log logging to PostgreSQL"],
    expectedOutcome: "A documented REST API with authentication, role checks, validation and tests, plus an OpenAPI description.",
    deploymentChecklist: [
      "Load secrets from environment variables and never commit them",
      "Run database migrations as a separate deploy step",
      "Add rate limiting and security headers",
      "Add a health check endpoint and structured request logs",
      "Document the API with an OpenAPI file"
    ],
    referenceLinks: [
      { title: "OWASP REST Security Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" },
      { title: "Express.js Routing Guide", url: "https://expressjs.com/en/guide/routing.html" }
    ]
  },

  // 8. PostgreSQL & Full Stack
  {
    id: "proj-8",
    slug: "multi-tenant-ecommerce-inventory-db",
    title: "Multi-Tenant E-Commerce Inventory & Order System",
    description: "An ACID-compliant relational schema featuring pessimistic locking, inventory reservation timeouts, and audit ledger triggers.",
    difficulty: "Advanced",
    category: "Full Stack",
    labCategory: "Database",
    technologySlugs: ["postgresql", "nodejs", "typescript"],
    techStack: ["PostgreSQL", "SQL", "Row-level security", "Migrations"],
    problemSolved: "Prevents overselling during high-concurrency flash sales through database transaction isolation, SELECT FOR UPDATE locking, and atomic stock debits.",
    coreFeatures: [
      "Atomic checkout transactions with SELECT FOR UPDATE to prevent race-condition overselling",
      "Automatic cart reservation expiry using scheduled background workers and PostgreSQL status triggers",
      "Partitioned order tables by timestamp (monthly range partitioning) for fast analytical queries",
      "Multi-tenant isolation using PostgreSQL Row-Level Security (RLS) policies"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Schema Design & Constraints",
        tasks: ["Design normalized 3NF schema (tenants, products, variants, inventory, orders)", "Establish foreign key cascade rules and check constraints", "Implement Row-Level Security (RLS) policies"]
      },
      {
        phase: "Phase 2",
        title: "Concurrent Checkout Transactions",
        tasks: ["Write raw SQL / Prisma transaction with Serializable or Read Committed + Row Lock", "Implement inventory reservation with 15-minute expiration timestamp", "Bench test with simulated 100 concurrent checkout requests"]
      },
      {
        phase: "Phase 3",
        title: "Performance & Partitioning",
        tasks: ["Add table range partitioning on orders table", "Create composite B-Tree indexes and analyze with EXPLAIN ANALYZE", "Set up connection pool tuning with PgBouncer"]
      }
    ],
    skillsLearned: ["PostgreSQL Transaction Isolation Levels", "Row-Level Security (RLS)", "Pessimistic vs Optimistic Locking", "EXPLAIN ANALYZE Performance Tuning"],
    stretchGoals: ["Materialized views for daily sales analytics with cron refresh", "Event notification triggers using LISTEN / NOTIFY"],
    expectedOutcome: "A normalized, tenant-isolated schema with migration history, indexes justified by query plans, and tests proving one tenant cannot read another's rows.",
    deploymentChecklist: [
      "Apply migrations from an empty database in CI",
      "Run EXPLAIN on the five main queries and record the plans",
      "Test tenant isolation with two tenants and a hostile query",
      "Document the backup and restore procedure and run it once"
    ],
    referenceLinks: [
      { title: "PostgreSQL Explicit Locking", url: "https://www.postgresql.org/docs/current/explicit-locking.html" },
      { title: "PostgreSQL Row Security Policies", url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html" }
    ]
  },

  // 9. Full Stack
  {
    id: "proj-9",
    slug: "collaborative-markdown-workspace",
    title: "Real-Time Collaborative Markdown Workspace",
    description: "A collaborative document workspace with presence avatars, live cursor tracking, conflict-free replicated data types (CRDTs), and WebSocket synchronization.",
    difficulty: "Advanced",
    category: "Full Stack",
    labCategory: "Full-stack",
    technologySlugs: ["react", "nextjs", "nodejs", "typescript"],
    techStack: ["Next.js", "WebSocket", "PostgreSQL", "TypeScript"],
    problemSolved: "Allows multiple remote teammates to write and edit documents simultaneously without overwriting changes or suffering sync desynchronization.",
    coreFeatures: [
      "Peer-to-peer or server-mediated CRDT text synchronization using Yjs or Automerge",
      "Live user presence showing colored cursors, selection highlights, and active teammate avatars",
      "Offline-first support: edits made while disconnected merge cleanly upon reconnection",
      "Version history snapshot timeline with visual diffing"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Editor & Local State",
        tasks: ["Integrate ProseMirror or CodeMirror markdown editor", "Set up local Yjs Doc and text binding", "Implement markdown preview panel"]
      },
      {
        phase: "Phase 2",
        title: "WebSocket Sync Server",
        tasks: ["Build Node.js WebSocket synchronization server with y-websocket", "Handle authentication and room-based channel routing", "Persist Yjs binary updates to PostgreSQL blob column"]
      },
      {
        phase: "Phase 3",
        title: "Awareness & Reconnection",
        tasks: ["Broadcast cursor positions and user profile metadata via awareness protocol", "Implement reconnection backoff with offline IndexedDB fallback", "Build document snapshot diff viewer"]
      }
    ],
    skillsLearned: ["CRDT fundamentals (Conflict-free Replicated Data Types)", "WebSocket state protocols", "IndexedDB offline caching", "ProseMirror/CodeMirror integration"],
    stretchGoals: ["Voice room presence using WebRTC audio mesh", "Export to styled PDF and Hugo markdown"],
    expectedOutcome: "A workspace where two browsers edit the same document and converge, with persistence and a written explanation of the conflict strategy.",
    deploymentChecklist: [
      "Run two clients against the deployed server and confirm convergence",
      "Persist documents and restore after a restart",
      "Secure the socket endpoint with authentication and origin checks",
      "Set up error monitoring and a health check"
    ],
    referenceLinks: [
      { title: "Yjs CRDT Framework", url: "https://yjs.dev" },
      { title: "CodeMirror 6 Architecture", url: "https://codemirror.net" }
    ]
  },

  // 10. AI Applications
  {
    id: "proj-10",
    slug: "retrieval-augmented-code-assistant",
    title: "RAG Documentation Q&A & Code Assistant",
    description: "An AI-powered technical assistant that answers developer questions with precise citations from custom documentation sets using vector embeddings.",
    difficulty: "Advanced",
    category: "AI Applications",
    labCategory: "Full-stack",
    technologySlugs: ["nextjs", "typescript", "postgresql"],
    techStack: ["TypeScript", "Embeddings", "Vector search", "Next.js"],
    problemSolved: "Eliminates AI hallucinations by grounding responses strictly within indexed technical documentation and linking users to source paragraphs.",
    coreFeatures: [
      "Document ingestion pipeline: markdown chunking with token overlap and metadata tracking",
      "Vector similarity search using PostgreSQL pgvector extension and cosine similarity",
      "Streaming LLM responses via Server-Sent Events (SSE) with clickable source citations",
      "Token usage telemetry, conversation history memory, and rate limiting"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Ingestion & Embedding",
        tasks: ["Build recursive text splitter for markdown headers and code blocks", "Generate embeddings using OpenAI or open-source embedding models", "Store vectors in PostgreSQL using pgvector extension"]
      },
      {
        phase: "Phase 2",
        title: "Retrieval & Query Pipeline",
        tasks: ["Implement cosine distance query: SELECT * ORDER BY embedding <=> query_vector", "Apply reciprocal rank fusion and threshold filtering", "Construct structured system prompt with retrieved context snippets"]
      },
      {
        phase: "Phase 3",
        title: "Streaming UI & Telemetry",
        tasks: ["Build streaming Next.js route handler with ReadableStream", "Render streaming markdown with syntax-highlighted code on client", "Add citation popovers linking directly to original documentation URLs"]
      }
    ],
    skillsLearned: ["pgvector & Vector Database indexing", "RAG (Retrieval-Augmented Generation) pipeline", "Streaming Server-Sent Events (SSE)", "Prompt engineering & chunking strategies"],
    stretchGoals: ["Hybrid search combining pgvector with PostgreSQL full-text search (BM25)", "User feedback thumbs up/down evaluation loop"],
    expectedOutcome: "An assistant that answers questions from a code repository with cited sources, and an evaluation set that shows how often it is right.",
    deploymentChecklist: [
      "Keep model API keys in server-side environment variables only",
      "Add per-user rate limits and a spend cap",
      "Log retrieval results to debug wrong answers",
      "Document the evaluation set and the current score"
    ],
    referenceLinks: [
      { title: "pgvector Extension Documentation", url: "https://github.com/pgvector/pgvector" },
      { title: "Vercel AI SDK Documentation", url: "https://sdk.vercel.ai/docs" }
    ]
  },

  // 11. Git & DevOps
  {
    id: "proj-11",
    slug: "custom-git-implementation-in-ts",
    title: "Mini-Git: Content-Addressable Storage Engine",
    description: "A functional Git CLI clone in TypeScript implementing SHA-1 hashing, blob objects, trees, commits, branching, and commit logs.",
    difficulty: "Advanced",
    category: "TypeScript",
    labCategory: "Developer tools",
    technologySlugs: ["typescript", "nodejs", "git"],
    techStack: ["TypeScript", "Node.js", "Content-addressable storage"],
    problemSolved: "Demystifies how Git stores versions internally, moving beyond memorized commands to understanding directed acyclic graphs of hash objects.",
    coreFeatures: [
      "Core plumbing commands: hash-object, cat-file, write-tree, commit-tree",
      "Porcelain commands: init, add, commit, branch, checkout, and log",
      "Zlib compression of loose object files inside custom .minigit directory",
      "Branch pointer management via HEAD and refs/heads files"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Object Store & Hashing",
        tasks: ["Implement SHA-1 hashing and loose object header formatting", "Write zlib compressed object files to disk", "Build cat-file to decompress and inspect blobs"]
      },
      {
        phase: "Phase 2",
        title: "Trees & Commits",
        tasks: ["Construct Tree objects representing directory file structures", "Create Commit objects linking author, timestamp, tree hash, and parent hash", "Implement staging area index file parser"]
      },
      {
        phase: "Phase 3",
        title: "Branches & Log Traversal",
        tasks: ["Manage symbolic HEAD reference and branch files", "Implement log command by traversing parent commit hashes backwards", "Add checkout command to rebuild working directory from tree"]
      }
    ],
    skillsLearned: ["Content-addressable file storage", "Zlib data compression", "DAG (Directed Acyclic Graph) traversal", "CLI argument parsing with Node.js"],
    stretchGoals: ["3-way merge conflict detection", "Packfile creation and indexing"],
    expectedOutcome: "A CLI that implements init, add, commit, log and checkout on a content-addressed object store, verified against real git for repository layout.",
    deploymentChecklist: [
      "Compare object hashes with real git on the same input",
      "Add integration tests that run in a temporary directory",
      "Publish the CLI with install instructions",
      "Write down which git features are intentionally missing"
    ],
    referenceLinks: [
      { title: "Git Internals - Git Objects", url: "https://git-scm.com/book/en/v2/Git-Internals-Git-Objects" }
    ]
  },

  // 12. Full Stack
  {
    id: "proj-12",
    slug: "distributed-job-queue-dashboard",
    title: "BullMQ-Style Distributed Background Job Worker",
    description: "A resilient job queue processing delayed jobs, retries with exponential backoff, dead-letter queues, and a real-time monitoring dashboard.",
    difficulty: "Intermediate",
    category: "Full Stack",
    labCategory: "Backend",
    technologySlugs: ["nodejs", "typescript", "react"],
    techStack: ["Node.js", "Redis", "TypeScript", "React"],
    problemSolved: "Enables applications to offload slow tasks (emails, video transcoding, PDF generation) from HTTP request cycles without losing jobs on server crashes.",
    coreFeatures: [
      "Job lifecycle management (waiting, active, completed, failed, delayed)",
      "Automatic retry with configurable exponential backoff and jitter",
      "Dead Letter Queue (DLQ) for inspecting poisoned jobs that exhaust retries",
      "Live metrics dashboard showing job processing rate, failure rates, and concurrency"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Queue Engine Core",
        tasks: ["Design Job interface and status state machine", "Implement atomic job popping with Redis or database locks", "Support priority weighting and delayed scheduling"]
      },
      {
        phase: "Phase 2",
        title: "Worker Process & Failure Handling",
        tasks: ["Build multi-concurrent worker processor loop", "Implement retry policy with exponential backoff equation", "Move failed jobs to dead-letter storage upon threshold exceed"]
      },
      {
        phase: "Phase 3",
        title: "Admin Dashboard UI",
        tasks: ["Build React management dashboard with real-time stats", "Add job retry and job purge actions", "Create job payload and stack trace viewer"]
      }
    ],
    skillsLearned: ["Asynchronous worker queue patterns", "Exponential backoff algorithms", "Dead letter queue failure management", "Real-time process telemetry"],
    stretchGoals: ["Job deduplication by custom unique ID", "Graceful worker shutdown handling SIGTERM"],
    expectedOutcome: "A job queue with retries, delays and a dashboard, and a test that shows no job is lost when a worker crashes.",
    deploymentChecklist: [
      "Run Redis with persistence and document the settings",
      "Deploy workers separately from the web process",
      "Alert on queue depth and failed job counts",
      "Test graceful shutdown during an active job"
    ],
    referenceLinks: [
      { title: "BullMQ Guide & Patterns", url: "https://docs.bullmq.io" }
    ]
  },

  // 13. React
  {
    id: "proj-13",
    slug: "interactive-form-builder-engine",
    title: "No-Code Dynamic Form Builder with Schema Export",
    description: "A drag-and-drop form construction tool with conditional visibility logic, input masking, live validation, and JSON Schema export.",
    difficulty: "Beginner",
    category: "React",
    labCategory: "Frontend",
    technologySlugs: ["react", "typescript"],
    techStack: ["React", "TypeScript", "JSON Schema", "Zod"],
    problemSolved: "Allows non-technical teams to create complex multi-step forms with dynamic field dependencies without needing developer deployment cycles.",
    coreFeatures: [
      "Visual field palette (text, number, date, select, checkbox, file upload)",
      "Rule engine for conditional display (e.g., show Field B only if Field A equals 'Yes')",
      "Live preview simulator with instant validation using React Hook Form & Zod",
      "One-click export to standard JSON Schema and clean React component code"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Form Schema Definition",
        tasks: ["Define FieldConfig and FormSchema TypeScript interfaces", "Build field properties editor (label, placeholder, required, validation)", "Set up centralized form state context"]
      },
      {
        phase: "Phase 2",
        title: "Drag and Drop Builder Canvas",
        tasks: ["Build reorderable canvas using lightweight drag-and-drop", "Implement field selection and property panel synchronization", "Add undo/redo history stack"]
      },
      {
        phase: "Phase 3",
        title: "Rule Engine & Code Generation",
        tasks: ["Implement conditional visibility evaluator", "Generate dynamic Zod validation schema on the fly", "Export clean copy-pasteable React component JSX"]
      }
    ],
    skillsLearned: ["React Hook Form dynamic registration", "Dynamic Zod schema generation", "State machine for condition evaluation", "Code generation from AST/JSON"],
    stretchGoals: ["Multi-step wizard layout with progress indicators", "Webhook submission endpoint testing"],
    expectedOutcome: "A form builder that renders and validates forms from a JSON definition, with accessible error messages and exportable schemas.",
    deploymentChecklist: [
      "Test that every field type exposes labels and error text to assistive technology",
      "Validate schemas on import and reject unknown field types",
      "Deploy to a static or server host over HTTPS",
      "Document the schema format with examples"
    ],
    referenceLinks: [
      { title: "React Hook Form Docs", url: "https://react-hook-form.com" },
      { title: "JSON Schema Specification", url: "https://json-schema.org" }
    ]
  },

  // 14. Next.js & Full Stack
  {
    id: "proj-14",
    slug: "developer-portfolio-cms-platform",
    title: "Headless Developer Portfolio with Analytics",
    description: "A fast personal developer site with dynamic project showcases, blog with RSS feed, and privacy-focused server-side analytics.",
    difficulty: "Beginner",
    category: "Next.js",
    labCategory: "Full-stack",
    technologySlugs: ["nextjs", "react", "typescript"],
    techStack: ["Next.js", "PostgreSQL", "TypeScript", "Markdown"],
    problemSolved: "Empowers engineers to present their real software work, code metrics, and articles with instant performance and zero third-party tracking scripts.",
    coreFeatures: [
      "Dynamic GitHub repository integration pulling stars, forks, and recent commit activity",
      "Static blog with syntax highlighting, reading time calculation, and RSS XML feed",
      "Server-side privacy analytics collecting pageviews without cookies or IP addresses",
      "Dark/Light theme toggle with zero layout shift and CSS variables"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Layout and Theming",
        tasks: ["Create sleek developer theme with Tailwind CSS", "Build responsive navbar, hero section, and project cards", "Configure theme provider without flash of unstyled content"]
      },
      {
        phase: "Phase 2",
        title: "Dynamic Integrations",
        tasks: ["Fetch GitHub API with Next.js ISR (revalidate: 3600)", "Build MDX blog engine with reading time calculator", "Generate sitemap.xml and rss.xml dynamically"]
      },
      {
        phase: "Phase 3",
        title: "Server Analytics & Optimization",
        tasks: ["Implement Next.js Route Handler recording lightweight view events", "Display aggregate project view counters", "Audit Lighthouse Score to achieve 100/100 across all 4 metrics"]
      }
    ],
    skillsLearned: ["Next.js Incremental Static Regeneration (ISR)", "GitHub REST API integration", "RSS and Sitemap generation", "Lighthouse optimization"],
    stretchGoals: ["Interactive terminal emulator Easter egg in hero", "Newsletter subscription with Resend API"],
    expectedOutcome: "A portfolio site with an authenticated editor, public pages with good metadata, and content you can update without redeploying.",
    deploymentChecklist: [
      "Protect editor routes and verify they reject signed-out users",
      "Set metadata and Open Graph tags on public pages",
      "Configure environment variables and database migrations for production",
      "Add a custom domain and verify HTTPS"
    ],
    referenceLinks: [
      { title: "Next.js Route Handlers", url: "https://nextjs.org/docs/app/building-your-application/routing/route-handlers" }
    ]
  },

  // 15. AI Applications
  {
    id: "proj-15",
    slug: "ai-prompt-evaluator-playground",
    title: "AI Prompt Optimization & Regression Testing Studio",
    description: "A test bench for evaluating LLM prompt variations side-by-side, benchmarking latency, token costs, and automated assertion criteria.",
    difficulty: "Intermediate",
    category: "AI Applications",
    labCategory: "Full-stack",
    technologySlugs: ["typescript", "react", "nextjs"],
    techStack: ["Next.js", "TypeScript", "LLM APIs", "PostgreSQL"],
    problemSolved: "Brings software engineering discipline and automated regression testing to prompt engineering, preventing degradation when modifying system instructions.",
    coreFeatures: [
      "Side-by-side multi-model or multi-prompt execution matrix",
      "Automated assertions: string contains, JSON schema validity, regex match, and semantic similarity",
      "Token usage and pricing calculator across different model tiers",
      "Test suite export and CI/CD integration script"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Evaluation Matrix UI",
        tasks: ["Build split-view comparison workspace", "Configure prompt variable interpolation syntax (e.g., {{input}})", "Set up model parameter sliders (temperature, top_p, max_tokens)"]
      },
      {
        phase: "Phase 2",
        title: "Execution Engine",
        tasks: ["Implement parallel API runner with rate limiting", "Measure response latency and calculate token costs", "Handle stream responses side-by-side"]
      },
      {
        phase: "Phase 3",
        title: "Assertion Suite & Reports",
        tasks: ["Build rule-based validator engine", "Display pass/fail indicators and scorecards", "Generate CSV and Markdown evaluation reports"]
      }
    ],
    skillsLearned: ["LLM API orchestration", "Prompt templating & token metrics", "Automated regression testing concepts", "Split-screen parallel UI design"],
    stretchGoals: ["LLM-as-a-judge automated grading", "Git-like prompt version history diffing"],
    expectedOutcome: "A tool that runs prompts against a test set, records scores and compares versions, with results stored per run.",
    deploymentChecklist: [
      "Keep provider keys on the server",
      "Cap tokens and concurrency per run",
      "Store prompt versions and results so runs are reproducible",
      "Handle provider errors and timeouts without losing a run"
    ],
    referenceLinks: [
      { title: "OpenAI API Documentation", url: "https://platform.openai.com/docs" }
    ]
  },

  // 16. Full Stack
  {
    id: "proj-16",
    slug: "url-shortener-analytics-service",
    title: "High-Performance URL Shortener & Click Stream Analytics",
    description: "A scalable URL shortening engine with Base62 encoding, Redis caching, geographic click tracking, and QR code generation.",
    difficulty: "Beginner",
    category: "Full Stack",
    labCategory: "Full-stack",
    technologySlugs: ["nodejs", "postgresql", "react"],
    techStack: ["Node.js", "PostgreSQL", "Redis", "React", "Recharts"],
    problemSolved: "Demonstrates core system design principles: Base62 hashing vs auto-increment IDs, high-throughput redirect caching, and asynchronous clickstream logging.",
    coreFeatures: [
      "Base62 encoding algorithm converting unique sequence IDs to short 7-character slugs",
      "Sub-10ms redirects via Redis caching of active short links",
      "Asynchronous click analytics logging (referrer, device type, country, timestamp)",
      "Interactive SVG QR code generator with downloadable high-res PNGs"
    ],
    milestones: [
      {
        phase: "Phase 1",
        title: "Encoding & Database Schema",
        tasks: ["Implement Base62 encoder/decoder in TypeScript", "Design PostgreSQL schema for links and click_events", "Handle custom alias collision checking"]
      },
      {
        phase: "Phase 2",
        title: "High-Speed Redirects & Caching",
        tasks: ["Build Express redirect handler with HTTP 301/302 status codes", "Add Redis cache lookaside layer with TTL", "Emit click event asynchronously without blocking redirect"]
      },
      {
        phase: "Phase 3",
        title: "Analytics Dashboard",
        tasks: ["Build frontend dashboard with Recharts click timeline", "Break down clicks by browser, device, and top referrers", "Integrate canvas QR code generation"]
      }
    ],
    skillsLearned: ["Base62 encoding & bijection mapping", "Cache-Aside pattern with Redis", "Asynchronous event logging", "HTTP 301 vs 302 redirect mechanics"],
    stretchGoals: ["Expiring links with password protection", "Custom domain routing with CNAME support"],
    expectedOutcome: "A shortener with fast redirects, click analytics and a dashboard, plus a short note on collision handling and cache behavior.",
    deploymentChecklist: [
      "Index the short code column and verify with EXPLAIN",
      "Add rate limiting on link creation",
      "Cache hot links and check hit rate",
      "Block open redirects to unsafe schemes",
      "Deploy with a managed database and backups enabled"
    ],
    referenceLinks: [
      { title: "System Design: Design a URL Shortener", url: "https://github.com/donnemartin/system-design-primer" }
    ]
  },
  // 17. Backend
  {
    id: "proj-17",
    slug: "webhook-delivery-service",
    title: "Reliable Webhook Delivery Service",
    description: "Build a service that accepts events, signs them and delivers them to customer endpoints with retries, backoff and a delivery log.",
    difficulty: "Intermediate",
    category: "Backend",
    labCategory: "Backend",
    technologySlugs: ["nodejs", "postgresql", "typescript"],
    techStack: ["Node.js", "TypeScript", "PostgreSQL", "HMAC signatures"],
    problemSolved: "Receivers go offline, respond slowly and get the same event twice. The service has to deliver at least once, let receivers detect duplicates and verify the sender, and show operators what happened to each event.",
    coreFeatures: [
      "Endpoint registration with a per-endpoint signing secret",
      "HMAC-SHA256 signature and timestamp headers on every delivery",
      "Retry schedule with exponential backoff and jitter, then a dead-letter state",
      "Delivery log with status code, latency and response snippet per attempt"
    ],
    milestones: [
      {
        phase: "Phase 1: Ingest",
        title: "Event intake and storage",
        tasks: ["Design the events, endpoints and attempts tables", "Validate the incoming payload and reject oversized bodies", "Store each event with an idempotency key supplied by the producer"]
      },
      {
        phase: "Phase 2: Delivery",
        title: "Worker, signing and retries",
        tasks: ["Claim due attempts with SELECT ... FOR UPDATE SKIP LOCKED", "Sign payloads and enforce a request timeout", "Schedule retries with backoff and a maximum attempt count"]
      },
      {
        phase: "Phase 3: Operations",
        title: "Visibility and safety",
        tasks: ["Expose a delivery log and manual replay endpoint", "Block delivery to private IP ranges to prevent SSRF", "Disable an endpoint after repeated failures and notify its owner"]
      }
    ],
    skillsLearned: ["At-least-once delivery and idempotency", "Exponential backoff with jitter", "Request signing and replay protection", "Postgres as a job queue", "SSRF defenses"],
    stretchGoals: ["Per-endpoint rate limiting", "Event type subscriptions and filtering", "Ordered delivery per entity key"],
    expectedOutcome: "A service that survives receiver outages without losing events, with a test that kills a worker mid-delivery and still delivers once the worker restarts.",
    deploymentChecklist: [
      "Store signing secrets encrypted or hashed per your design, never in logs",
      "Run at least two worker instances and confirm no attempt is claimed twice",
      "Set an outbound timeout and a response size limit",
      "Add an alert on dead-letter count and oldest pending attempt age",
      "Document the signature verification steps for receivers"
    ],
    referenceLinks: [
      { title: "MDN: Retry-After header", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After" }
    ]
  },

  // 18. Database
  {
    id: "proj-18",
    slug: "postgres-query-performance-lab",
    title: "PostgreSQL Query Performance Lab",
    description: "Load a realistic dataset, find slow queries, fix them with indexes and rewrites, and prove each change with EXPLAIN output.",
    difficulty: "Intermediate",
    category: "Database",
    labCategory: "Database",
    technologySlugs: ["postgresql"],
    techStack: ["PostgreSQL", "SQL", "EXPLAIN ANALYZE", "pg_stat_statements"],
    problemSolved: "Most application slowness is a missing index or a query shape the planner cannot use. This project builds the habit of measuring before and after instead of guessing.",
    coreFeatures: [
      "Seed script that generates a few million rows with skewed data",
      "Benchmark harness that runs each query several times and records timings",
      "Before and after EXPLAIN (ANALYZE, BUFFERS) output for each fix",
      "Written findings per query: cause, change, measured effect and write cost"
    ],
    milestones: [
      {
        phase: "Phase 1: Baseline",
        title: "Dataset and benchmark harness",
        tasks: ["Create orders, customers and order_items tables", "Generate data with uneven customer activity", "Record baseline timings and plans"]
      },
      {
        phase: "Phase 2: Indexing",
        title: "Fix the slow queries",
        tasks: ["Add composite, partial and covering indexes where the plan justifies them", "Rewrite a correlated subquery and an OFFSET pagination query", "Show an index the planner ignores and explain why"]
      },
      {
        phase: "Phase 3: Trade-offs",
        title: "Write cost and maintenance",
        tasks: ["Measure insert throughput before and after the indexes", "Check index size and unused indexes", "Run VACUUM ANALYZE and show how stale statistics change a plan"]
      }
    ],
    skillsLearned: ["Reading query plans", "Choosing index types and column order", "Keyset versus OFFSET pagination", "Planner statistics", "Index write cost"],
    stretchGoals: ["Table partitioning by date", "Materialized view with a refresh strategy", "Compare B-tree and BRIN on time-series data"],
    expectedOutcome: "A repository with reproducible benchmarks and a findings document that explains each speedup with numbers.",
    deploymentChecklist: [
      "Make the seed and benchmark steps reproducible with one command",
      "Pin the PostgreSQL major version in the README",
      "Commit plans as text files next to the queries",
      "State the hardware and dataset size used for each timing"
    ],
    referenceLinks: [
      { title: "PostgreSQL docs: Indexes", url: "https://www.postgresql.org/docs/current/indexes.html" },
      { title: "PostgreSQL docs: Performance Tips", url: "https://www.postgresql.org/docs/current/performance-tips.html" },
      { title: "PostgreSQL docs: EXPLAIN", url: "https://www.postgresql.org/docs/current/sql-explain.html" }
    ]
  },

  // 19. Database
  {
    id: "proj-19",
    slug: "event-sourced-ledger-database",
    title: "Event-Sourced Ledger on PostgreSQL",
    description: "Model account balances as an append-only list of entries, enforce double-entry rules in the database and rebuild balances from history.",
    difficulty: "Advanced",
    category: "Database",
    labCategory: "Database",
    technologySlugs: ["postgresql", "typescript"],
    techStack: ["PostgreSQL", "SQL", "TypeScript", "Transactions"],
    problemSolved: "Balances stored as a single mutable number lose history and break under concurrent updates. An append-only ledger keeps an audit trail and makes concurrency rules explicit.",
    coreFeatures: [
      "Append-only entries table with constraints that block updates and deletes",
      "Transfers that write balanced debit and credit entries in one transaction",
      "Balance projection that can be rebuilt from the entries",
      "Idempotency keys so a retried transfer is applied once"
    ],
    milestones: [
      {
        phase: "Phase 1: Schema",
        title: "Accounts, entries and invariants",
        tasks: ["Create accounts, transfers and entries tables", "Add a constraint or trigger that rejects unbalanced transfers", "Block UPDATE and DELETE on entries"]
      },
      {
        phase: "Phase 2: Concurrency",
        title: "Safe transfers",
        tasks: ["Prevent overdrafts under concurrent transfers with row locks or serializable isolation", "Add idempotency keys with a unique index", "Write a test that fires many parallel transfers and checks totals"]
      },
      {
        phase: "Phase 3: Projections",
        title: "Balances and reconciliation",
        tasks: ["Maintain a balance table updated in the same transaction", "Write a rebuild job and a reconciliation query that compares both", "Expose statement queries with keyset pagination"]
      }
    ],
    skillsLearned: ["Isolation levels and locking", "Constraints and triggers as invariants", "Idempotent writes", "Projections and reconciliation", "Audit-friendly design"],
    stretchGoals: ["Multi-currency entries", "Snapshots to speed up balance rebuilds", "Reversal entries instead of edits"],
    expectedOutcome: "A ledger where the concurrency test never produces a negative balance or a mismatch between entries and balances.",
    deploymentChecklist: [
      "Run migrations from an empty database in CI",
      "Use a database role for the app that cannot update or delete entries",
      "Schedule the reconciliation query and alert on any difference",
      "Document backup, restore and point-in-time recovery expectations"
    ],
    referenceLinks: [
      { title: "PostgreSQL docs: Concurrency Control", url: "https://www.postgresql.org/docs/current/mvcc.html" },
      { title: "PostgreSQL docs: Data Definition", url: "https://www.postgresql.org/docs/current/ddl.html" }
    ]
  },

  // 20. Cloud
  {
    id: "proj-20",
    slug: "containerized-cicd-deployment-pipeline",
    title: "Containerized CI/CD Deployment Pipeline",
    description: "Package a web service in a small, non-root container image and ship it through a pipeline that tests, builds, scans and deploys on every merge.",
    difficulty: "Intermediate",
    category: "Cloud",
    labCategory: "Cloud",
    technologySlugs: ["nodejs", "git"],
    techStack: ["Docker", "GitHub Actions", "Node.js", "A container host of your choice"],
    problemSolved: "Manual deploys are slow and unrepeatable. A pipeline makes every release the same sequence of checks and gives you a quick path to roll back.",
    coreFeatures: [
      "Multi-stage Dockerfile with a non-root runtime user and a health check",
      "Workflow that runs tests, builds the image and tags it with the commit SHA",
      "Deployment to a staging environment on merge and to production on release",
      "One-command rollback to a previous image tag"
    ],
    milestones: [
      {
        phase: "Phase 1: Container",
        title: "Build a small, safe image",
        tasks: ["Write a multi-stage Dockerfile and a .dockerignore", "Run as a non-root user with a read-only root filesystem where possible", "Add a /healthz endpoint and a container health check"]
      },
      {
        phase: "Phase 2: Pipeline",
        title: "Continuous integration",
        tasks: ["Run lint and tests on every pull request", "Build and push the image to a registry on merge", "Cache dependencies and image layers to keep runs short"]
      },
      {
        phase: "Phase 3: Delivery",
        title: "Deploy and roll back",
        tasks: ["Deploy to staging automatically and run a smoke test", "Require approval for production", "Practice a rollback and record how long it takes"]
      }
    ],
    skillsLearned: ["Docker image design", "CI/CD workflow structure", "Secrets handling in pipelines", "Release and rollback strategy", "Smoke testing deployments"],
    stretchGoals: ["Image vulnerability scanning gate", "Blue-green or canary deploy", "Preview environment per pull request"],
    expectedOutcome: "A repository where merging a change deploys it to staging with no manual steps, and a documented, tested rollback.",
    deploymentChecklist: [
      "Store registry and cloud credentials as encrypted pipeline secrets, not in the repository",
      "Use short-lived or least-privilege deploy credentials",
      "Pin base image versions and rebuild on a schedule for security patches",
      "Confirm the health check fails the deploy when the app is broken",
      "Document the rollback command"
    ],
    referenceLinks: [
      { title: "Docker docs: Building best practices", url: "https://docs.docker.com/build/building/best-practices/" },
      { title: "GitHub Docs: Understanding GitHub Actions", url: "https://docs.github.com/en/actions/get-started/understand-github-actions" },
      { title: "OWASP Docker Security Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html" }
    ]
  },

  // 21. Cloud
  {
    id: "proj-21",
    slug: "serverless-image-processing-pipeline",
    title: "Event-Driven Image Processing Pipeline",
    description: "Accept uploads through signed URLs, process images asynchronously from a queue and serve the results with cache headers.",
    difficulty: "Advanced",
    category: "Cloud",
    labCategory: "Cloud",
    technologySlugs: ["nodejs", "typescript", "system-design"],
    techStack: ["TypeScript", "Object storage", "Message queue", "Serverless functions"],
    problemSolved: "Resizing images inside a web request ties up servers and fails on large files. Moving the work to a queue lets uploads stay fast and lets processing scale and retry on its own.",
    coreFeatures: [
      "Direct-to-storage uploads using short-lived signed URLs with size and type limits",
      "Queue-triggered worker that creates several output sizes",
      "Status endpoint reporting pending, processed or failed per image",
      "Dead-letter queue and a replay command for failed jobs"
    ],
    milestones: [
      {
        phase: "Phase 1: Upload",
        title: "Signed uploads",
        tasks: ["Issue signed URLs with an expiry and a content-length limit", "Record each upload in a metadata table", "Reject files that fail magic-byte checks after upload"]
      },
      {
        phase: "Phase 2: Processing",
        title: "Queue and worker",
        tasks: ["Publish an event when an object is created", "Process idempotently so a duplicate event does not create duplicates", "Send repeated failures to a dead-letter queue"]
      },
      {
        phase: "Phase 3: Delivery",
        title: "Serve and observe",
        tasks: ["Serve outputs with long cache lifetimes and content-hashed names", "Add metrics for queue depth, processing time and failure rate", "Set a lifecycle rule that removes unprocessed originals after a retention period"]
      }
    ],
    skillsLearned: ["Event-driven architecture", "At-least-once processing and idempotency", "Signed URL security", "Dead-letter queues", "Cost and cache awareness"],
    stretchGoals: ["Content moderation hook before publishing", "Infrastructure defined as code", "Per-user storage quotas"],
    expectedOutcome: "A pipeline that handles a burst of uploads without timing out, with measured processing times and a failure path you have exercised.",
    deploymentChecklist: [
      "Give each function a role with only the permissions it needs",
      "Keep the storage bucket private and serve through signed or CDN-restricted access",
      "Set function timeouts and memory limits from measured values",
      "Define alarms for dead-letter queue depth and error rate",
      "Estimate monthly cost at your expected volume and write it in the README"
    ],
    referenceLinks: []
  },

  // 22. SaaS
  {
    id: "proj-22",
    slug: "multi-tenant-saas-starter",
    title: "Multi-Tenant SaaS Starter",
    description: "Build the foundation every SaaS needs: organizations, memberships, roles, invitations and strict tenant data isolation.",
    difficulty: "Advanced",
    category: "SaaS",
    labCategory: "SaaS",
    technologySlugs: ["nextjs", "typescript", "postgresql"],
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Zod"],
    problemSolved: "Most SaaS data leaks come from a missing tenant filter on one query. A starter that enforces isolation in one place, and tests it, avoids rewriting the foundation later.",
    coreFeatures: [
      "Organizations with owner, admin and member roles",
      "Email invitations with expiring single-use tokens",
      "Every query scoped by organization through one data-access layer",
      "Audit log of membership and role changes"
    ],
    milestones: [
      {
        phase: "Phase 1: Identity",
        title: "Users, organizations and roles",
        tasks: ["Design users, organizations and memberships tables", "Implement sign-up, sign-in and organization switching", "Write a permission helper that maps roles to actions"]
      },
      {
        phase: "Phase 2: Isolation",
        title: "Tenant-scoped data access",
        tasks: ["Route all queries through a function that requires an organization id", "Add row-level security or equivalent checks as a second layer", "Write tests where tenant A requests tenant B's ids and gets a 404"]
      },
      {
        phase: "Phase 3: Team features",
        title: "Invitations and audit",
        tasks: ["Create and accept invitations with hashed tokens", "Prevent removing the last owner", "Record and display the audit log"]
      }
    ],
    skillsLearned: ["Tenant isolation strategies", "Role-based access control", "Secure invitation flows", "Authorization testing", "Audit logging"],
    stretchGoals: ["Custom subdomain per organization", "SSO with SAML or OIDC", "Per-organization feature flags"],
    expectedOutcome: "A reusable starter with an authorization test suite proving cross-tenant access fails on every route.",
    deploymentChecklist: [
      "Set secure, httpOnly, same-site session cookies and test them over HTTPS",
      "Hash invitation and reset tokens before storing them",
      "Rate limit sign-in and invitation endpoints",
      "Run migrations as a separate step before the new app version starts",
      "Verify email sending with a real provider in staging"
    ],
    referenceLinks: [
      { title: "Next.js docs: Multi-tenant", url: "https://nextjs.org/docs/app/guides/multi-tenant" },
      { title: "OWASP Multi-Tenant Security Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html" }
    ]
  },

  // 23. SaaS
  {
    id: "proj-23",
    slug: "usage-based-billing-metering",
    title: "Usage Metering and Billing Engine",
    description: "Record usage events, aggregate them per billing period and produce invoices with plan limits and overage charges.",
    difficulty: "Advanced",
    category: "SaaS",
    labCategory: "SaaS",
    technologySlugs: ["nodejs", "postgresql", "typescript"],
    techStack: ["Node.js", "TypeScript", "PostgreSQL", "Payment provider sandbox"],
    problemSolved: "Charging by usage requires counting every event once, even when clients retry, and producing totals that a customer can audit.",
    coreFeatures: [
      "Usage ingest endpoint with idempotency keys",
      "Plans with included quantities and overage prices",
      "Period close job that aggregates usage and generates an invoice",
      "Customer-facing usage page that matches the invoice line items"
    ],
    milestones: [
      {
        phase: "Phase 1: Ingest",
        title: "Reliable usage events",
        tasks: ["Define the usage_events table with a unique idempotency key", "Validate meters, quantities and timestamps", "Reject events for periods that are already closed"]
      },
      {
        phase: "Phase 2: Billing",
        title: "Plans and invoices",
        tasks: ["Model plans, subscriptions and prices", "Implement proration for mid-period plan changes", "Generate invoices with line items from aggregated usage"]
      },
      {
        phase: "Phase 3: Payments",
        title: "Collection and reconciliation",
        tasks: ["Create charges through the provider sandbox and handle webhooks", "Handle failed payments with a retry schedule", "Reconcile invoices against provider records"]
      }
    ],
    skillsLearned: ["Idempotent ingestion", "Time-window aggregation", "Money handling with integer minor units", "Webhook handling", "Reconciliation"],
    stretchGoals: ["Tiered and volume pricing", "Usage alerts at 80 and 100 percent of a plan", "Credit notes and refunds"],
    expectedOutcome: "A billing engine where replaying the same events yields the same invoice, with tests for rounding, proration and late events.",
    deploymentChecklist: [
      "Keep payment provider keys server-side and use test mode until launch",
      "Verify webhook signatures and process each event id once",
      "Store money as integers with an explicit currency",
      "Make the period close job safe to run twice",
      "Back up the usage and invoice tables with a tested restore"
    ],
    referenceLinks: []
  },

  // 24. SaaS
  {
    id: "proj-24",
    slug: "customer-feedback-roadmap-board",
    title: "Customer Feedback and Public Roadmap Board",
    description: "Let customers submit and vote on ideas, and let the team triage them into a public roadmap with status updates.",
    difficulty: "Beginner",
    category: "SaaS",
    labCategory: "SaaS",
    technologySlugs: ["nextjs", "react", "postgresql"],
    techStack: ["Next.js", "React", "PostgreSQL", "Zod"],
    problemSolved: "Teams collect feedback in email and chat and lose it. A shared board with voting shows what customers want and gives them visible follow-up.",
    coreFeatures: [
      "Idea submission with title, description and duplicate suggestions",
      "One vote per user per idea enforced by a unique constraint",
      "Admin triage with statuses: planned, in progress, shipped",
      "Public roadmap page and a changelog entry when an idea ships"
    ],
    milestones: [
      {
        phase: "Phase 1: Submit and vote",
        title: "Core board",
        tasks: ["Create ideas and votes tables", "Build the idea list with sorting by votes and date", "Toggle a vote with optimistic UI and server confirmation"]
      },
      {
        phase: "Phase 2: Triage",
        title: "Admin workflow",
        tasks: ["Add an admin role and a protected triage view", "Merge duplicate ideas and move votes to the target", "Notify voters by email when status changes"]
      },
      {
        phase: "Phase 3: Public pages",
        title: "Roadmap and changelog",
        tasks: ["Render a public roadmap grouped by status", "Publish changelog entries linked to shipped ideas", "Add moderation and a spam limit on submissions"]
      }
    ],
    skillsLearned: ["Relational modeling for votes", "Optimistic updates", "Role-based admin screens", "Moderation and abuse limits", "Transactional email"],
    stretchGoals: ["Embeddable widget for customer sites", "Comment threads with mentions", "Weighted votes by plan"],
    expectedOutcome: "A deployed board where the vote constraint and admin permissions are covered by tests, and the public roadmap updates when an idea ships.",
    deploymentChecklist: [
      "Verify the admin routes reject non-admin users",
      "Rate limit submissions and votes per user and per IP",
      "Sanitize or escape user-submitted text before rendering",
      "Set unique titles and descriptions on public pages",
      "Configure an email provider and test the status notification"
    ],
    referenceLinks: []
  }
];

/** Derives stable milestone ids (`${slug}-m1`, `${slug}-m2`, ...) from the milestone position. */
export function withMilestoneIds(project: ProjectInput): Project {
  return {
    ...project,
    milestones: project.milestones.map((milestone, index) => ({
      ...milestone,
      id: `${project.slug}-m${index + 1}`
    }))
  };
}

export const PROJECTS: Project[] = PROJECT_INPUTS.map(withMilestoneIds);

export function getProjectMilestoneIds(slug: string): string[] {
  return PROJECTS.find(p => p.slug === slug)?.milestones.map(m => m.id) ?? [];
}

export function isProjectMilestone(slug: string, milestoneId: string): boolean {
  return getProjectMilestoneIds(slug).includes(milestoneId);
}

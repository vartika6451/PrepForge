/**
 * Developer roadmaps (Frontend, Backend, Programming, Database, DevOps & Cloud, Computer Science).
 *
 * URL verification method (no website could be fetched from the build sandbox, so every URL was
 * checked against the GitHub repository that publishes the page, using `gh api repos/<repo>/contents/<path>`):
 *  - MDN: mdn/content files/en-us/web/{html,css,javascript,accessibility}, web/http/{guides,reference}
 *  - TypeScript: microsoft/TypeScript-Website handbook-v2 (permalink front matter gives the page URL)
 *  - React: reactjs/react.dev src/content/learn. Next.js: vercel/next.js docs/01-app/01-getting-started
 *  - Node.js: nodejs/node doc/api. Express: expressjs/expressjs.com src/content/docs/en/4x/guide
 *  - FastAPI: tiangolo/fastapi docs/en/docs/tutorial. OWASP: OWASP/CheatSheetSeries cheatsheets
 *  - Python: python/cpython Doc/{tutorial,library}. C++: isocpp/CppCoreGuidelines (gh-pages branch)
 *  - Java: openjdk/jdk README names https://openjdk.org/ (only the site root is linked)
 *  - PostgreSQL: postgres/postgres doc/src/sgml (chapter ids: tutorial-start, ddl, indexes, mvcc,
 *    tutorial-transactions). MongoDB: mongodb/docs content/manual/manual/source/*.txt
 *  - Git: git/git Documentation/gittutorial.adoc. Pro Git: progit/progit2. GitHub: github/docs content
 *  - Docker: docker/docs content/manuals/{engine,build,compose}
 *  - AWS: the archived awsdocs/* repositories (iam-user-guide, amazon-ec2-user-guide) carry a notice naming
 *    https://docs.aws.amazon.com/ as the official documentation site. Only the site root is linked.
 *  - System design: donnemartin/system-design-primer. OS: https://pages.cs.wisc.edu/~remzi/OSTEP/ and
 *    networking: https://gaia.cs.umass.edu/kurose_ross/online_lectures.htm, both listed in ossu/computer-science.
 *  - javascript.info: javascript-tutorial/en.javascript.info. Full Stack Open: fullstack-hy2020 repo.
 *    The Odin Project: TheOdinProject/curriculum README. roadmap.sh: kamranahmedse/developer-roadmap roadmaps/<name>.
 *
 * Paid courses: none are listed. A paid course page cannot be verified through GitHub, so the "Paid"
 * label and the `paidCourses` field exist in the type but stay empty until a course can be verified.
 * Interview questions, assignments and summaries are written for this project.
 */

export type DevRoadmapLevel = "beginner" | "intermediate" | "advanced";

export const DEV_ROADMAP_LEVELS: readonly DevRoadmapLevel[] = ["beginner", "intermediate", "advanced"];

export const DEV_ROADMAP_LEVEL_LABELS: Record<DevRoadmapLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced"
};

export interface DevRoadmapResource {
  title: string;
  url: string;
  provider: string;
  pricing: "Free" | "Paid";
}

export interface DevRoadmapTopic {
  /** Stable id, unique inside the roadmap. Stored in user_roadmap_progress.topic_id. */
  id: string;
  title: string;
  level: DevRoadmapLevel;
  summary: string;
  resources: DevRoadmapResource[];
}

export interface DevRoadmapInterviewQuestion {
  id: string;
  level: DevRoadmapLevel;
  question: string;
  hint: string;
}

export interface DevRoadmapAssignment {
  id: string;
  level: DevRoadmapLevel;
  title: string;
  description: string;
}

export interface DevRoadmap {
  /** Stable id. Stored in user_roadmap_progress.roadmap_id. */
  id: string;
  slug: string;
  title: string;
  summary: string;
  docsUrl: string;
  docsTitle: string;
  topics: DevRoadmapTopic[];
  paidCourses: DevRoadmapResource[];
  interviewQuestions: DevRoadmapInterviewQuestion[];
  assignments: DevRoadmapAssignment[];
  /** Slugs from src/data/projects.ts. */
  projectSlugs: string[];
}

function doc(title: string, url: string, provider: string): DevRoadmapResource {
  return { title, url, provider, pricing: "Free" };
}

const MDN = "Mozilla Developer Network";
const PG = "PostgreSQL Global Development Group";

const R = {
  mdnHtml: doc("MDN: HTML", "https://developer.mozilla.org/en-US/docs/Web/HTML", MDN),
  mdnCss: doc("MDN: CSS", "https://developer.mozilla.org/en-US/docs/Web/CSS", MDN),
  mdnJs: doc("MDN: JavaScript", "https://developer.mozilla.org/en-US/docs/Web/JavaScript", MDN),
  mdnA11y: doc("MDN: Accessibility", "https://developer.mozilla.org/en-US/docs/Web/Accessibility", MDN),
  mdnHttp: doc("MDN: An overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview", MDN),
  mdnMethods: doc("MDN: HTTP request methods", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods", MDN),
  mdnAuth: doc("MDN: HTTP authentication", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Authentication", MDN),
  jsInfo: doc("The Modern JavaScript Tutorial", "https://javascript.info", "javascript.info"),
  odin: doc("The Odin Project", "https://www.theodinproject.com/", "The Odin Project"),
  fso: doc("Full Stack Open", "https://fullstackopen.com/", "University of Helsinki"),
  tsHandbook: doc("TypeScript Handbook", "https://www.typescriptlang.org/docs/handbook/intro.html", "Microsoft"),
  tsNarrowing: doc("TypeScript: Narrowing", "https://www.typescriptlang.org/docs/handbook/2/narrowing.html", "Microsoft"),
  reactLearn: doc("React: Learn React", "https://react.dev/learn", "React team"),
  reactThinking: doc("React: Thinking in React", "https://react.dev/learn/thinking-in-react", "React team"),
  nextInstall: doc("Next.js: Installation", "https://nextjs.org/docs/app/getting-started/installation", "Vercel"),
  nextComponents: doc(
    "Next.js: Server and Client Components",
    "https://nextjs.org/docs/app/getting-started/server-and-client-components",
    "Vercel"
  ),
  nextFetching: doc("Next.js: Fetching data", "https://nextjs.org/docs/app/getting-started/fetching-data", "Vercel"),
  nextRoutes: doc("Next.js: Route Handlers", "https://nextjs.org/docs/app/getting-started/route-handlers", "Vercel"),
  nodeHttp: doc("Node.js API: http", "https://nodejs.org/api/http.html", "OpenJS Foundation"),
  nodeEvents: doc("Node.js API: events", "https://nodejs.org/api/events.html", "OpenJS Foundation"),
  expressRouting: doc("Express: Routing", "https://expressjs.com/en/guide/routing.html", "OpenJS Foundation"),
  expressMiddleware: doc("Express: Using middleware", "https://expressjs.com/en/guide/using-middleware.html", "OpenJS Foundation"),
  expressErrors: doc("Express: Error handling", "https://expressjs.com/en/guide/error-handling.html", "OpenJS Foundation"),
  fastapiFirst: doc("FastAPI: First steps", "https://fastapi.tiangolo.com/tutorial/first-steps/", "FastAPI"),
  fastapiBody: doc("FastAPI: Request body", "https://fastapi.tiangolo.com/tutorial/body/", "FastAPI"),
  fastapiDeps: doc("FastAPI: Dependencies", "https://fastapi.tiangolo.com/tutorial/dependencies/", "FastAPI"),
  fastapiSecurity: doc("FastAPI: Security", "https://fastapi.tiangolo.com/tutorial/security/", "FastAPI"),
  owaspAuth: doc(
    "OWASP Authentication Cheat Sheet",
    "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html",
    "OWASP"
  ),
  owaspSession: doc(
    "OWASP Session Management Cheat Sheet",
    "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html",
    "OWASP"
  ),
  owaspRest: doc(
    "OWASP REST Security Cheat Sheet",
    "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html",
    "OWASP"
  ),
  systemDesign: doc("The System Design Primer", "https://github.com/donnemartin/system-design-primer", "Donne Martin"),
  pyTutorial: doc("Python Tutorial", "https://docs.python.org/3/tutorial/", "Python Software Foundation"),
  pyData: doc("Python: Data Structures", "https://docs.python.org/3/tutorial/datastructures.html", "Python Software Foundation"),
  pyClasses: doc("Python: Classes", "https://docs.python.org/3/tutorial/classes.html", "Python Software Foundation"),
  pyAsyncio: doc("Python: asyncio", "https://docs.python.org/3/library/asyncio.html", "Python Software Foundation"),
  openjdk: doc("OpenJDK", "https://openjdk.org/", "OpenJDK community"),
  cppGuidelines: doc(
    "C++ Core Guidelines",
    "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines",
    "Standard C++ Foundation"
  ),
  pgStart: doc("PostgreSQL: Tutorial, Getting Started", "https://www.postgresql.org/docs/current/tutorial-start.html", PG),
  pgQueries: doc("PostgreSQL: Queries", "https://www.postgresql.org/docs/current/queries.html", PG),
  pgDdl: doc("PostgreSQL: Data Definition", "https://www.postgresql.org/docs/current/ddl.html", PG),
  pgIndexes: doc("PostgreSQL: Indexes", "https://www.postgresql.org/docs/current/indexes.html", PG),
  pgTx: doc("PostgreSQL: Transactions", "https://www.postgresql.org/docs/current/tutorial-transactions.html", PG),
  pgMvcc: doc("PostgreSQL: Concurrency Control", "https://www.postgresql.org/docs/current/mvcc.html", PG),
  mongoIntro: doc("MongoDB Manual: Introduction", "https://www.mongodb.com/docs/manual/introduction/", "MongoDB"),
  mongoCrud: doc("MongoDB Manual: CRUD operations", "https://www.mongodb.com/docs/manual/crud/", "MongoDB"),
  mongoIndexes: doc("MongoDB Manual: Indexes", "https://www.mongodb.com/docs/manual/indexes/", "MongoDB"),
  mongoModeling: doc("MongoDB Manual: Data modeling", "https://www.mongodb.com/docs/manual/data-modeling/", "MongoDB"),
  gitTutorial: doc("Git: gittutorial", "https://git-scm.com/docs/gittutorial", "Git project"),
  proGit: doc("Pro Git", "https://git-scm.com/book/en/v2", "Scott Chacon and Ben Straub"),
  ghWhat: doc("GitHub Docs: What is GitHub?", "https://docs.github.com/en/get-started/start-your-journey/what-is-github", "GitHub"),
  ghActions: doc("GitHub Docs: GitHub Actions", "https://docs.github.com/en/actions", "GitHub"),
  dockerfile: doc("Docker Docs: Dockerfile overview", "https://docs.docker.com/build/concepts/dockerfile/", "Docker"),
  dockerCompose: doc("Docker Docs: Compose", "https://docs.docker.com/compose/", "Docker"),
  dockerEngine: doc("Docker Docs: Docker Engine", "https://docs.docker.com/engine/", "Docker"),
  awsDocs: doc("AWS Documentation", "https://docs.aws.amazon.com/", "Amazon Web Services"),
  ostep: doc("Operating Systems: Three Easy Pieces", "https://pages.cs.wisc.edu/~remzi/OSTEP/", "Remzi and Andrea Arpaci-Dusseau"),
  kurose: doc(
    "Computer Networking: A Top-Down Approach, online lectures",
    "https://gaia.cs.umass.edu/kurose_ross/online_lectures.htm",
    "Kurose and Ross"
  ),
  rmFrontend: doc("roadmap.sh: Frontend", "https://roadmap.sh/frontend", "roadmap.sh"),
  rmBackend: doc("roadmap.sh: Backend", "https://roadmap.sh/backend", "roadmap.sh"),
  rmJava: doc("roadmap.sh: Java", "https://roadmap.sh/java", "roadmap.sh"),
  rmSql: doc("roadmap.sh: SQL", "https://roadmap.sh/sql", "roadmap.sh"),
  rmDevops: doc("roadmap.sh: DevOps", "https://roadmap.sh/devops", "roadmap.sh"),
  rmCs: doc("roadmap.sh: Computer Science", "https://roadmap.sh/computer-science", "roadmap.sh")
};

export const DEV_ROADMAPS: DevRoadmap[] = [
  {
    id: "dr-frontend",
    slug: "frontend",
    title: "Frontend Developer",
    summary: "From semantic HTML and CSS layout to typed React applications and the Next.js App Router.",
    docsTitle: "MDN Web Docs",
    docsUrl: "https://developer.mozilla.org/en-US/docs/Web",
    topics: [
      { id: "html", title: "HTML", level: "beginner", summary: "Semantic elements, forms, links, media and document structure.", resources: [R.mdnHtml, R.odin] },
      { id: "css", title: "CSS", level: "beginner", summary: "The cascade, box model, flexbox, grid and responsive layout.", resources: [R.mdnCss, R.odin] },
      { id: "javascript", title: "JavaScript", level: "beginner", summary: "Types, functions, closures, the DOM, promises and modules.", resources: [R.mdnJs, R.jsInfo, R.rmFrontend] },
      { id: "typescript", title: "TypeScript", level: "intermediate", summary: "Static types, narrowing, generics and strict compiler options.", resources: [R.tsHandbook, R.tsNarrowing] },
      { id: "react", title: "React", level: "intermediate", summary: "Components, props, state, effects and composing UI from data.", resources: [R.reactLearn, R.reactThinking, R.fso] },
      { id: "accessibility", title: "Web accessibility", level: "intermediate", summary: "Keyboard support, focus handling, ARIA roles and readable contrast.", resources: [R.mdnA11y] },
      { id: "nextjs", title: "Next.js", level: "advanced", summary: "File-based routing, layouts, and the App Router rendering model.", resources: [R.nextInstall] },
      { id: "nextjs-components", title: "Next.js server and client components", level: "advanced", summary: "Choose where components render and what ships to the browser.", resources: [R.nextComponents, R.nextFetching] }
    ],
    paidCourses: [],
    interviewQuestions: [
      { id: "fe-q1", level: "beginner", question: "When would you use a button element instead of a clickable div?", hint: "Native keyboard, focus and role semantics come for free." },
      { id: "fe-q2", level: "beginner", question: "Explain how the CSS box model sizes an element.", hint: "Content, padding, border, margin, and what box-sizing changes." },
      { id: "fe-q3", level: "intermediate", question: "Why does React require a stable key on list items?", hint: "Reconciliation matches items by key so state follows the right item." },
      { id: "fe-q4", level: "intermediate", question: "How does TypeScript narrowing work on a union type?", hint: "Control flow checks such as typeof, in, equality and discriminant fields." },
      { id: "fe-q5", level: "advanced", question: "What decides whether a Next.js component runs on the server or the client?", hint: "Default is server; the use client boundary moves a subtree to the client." },
      { id: "fe-q6", level: "advanced", question: "How would you reduce the JavaScript sent for a content-heavy page?", hint: "Keep components on the server, split client islands, lazy load heavy code." }
    ],
    assignments: [
      { id: "fe-a1", level: "beginner", title: "Responsive profile page", description: "Build a single page with semantic landmarks, a flexbox header and a grid of cards that reflows on small screens." },
      { id: "fe-a2", level: "intermediate", title: "Typed to-do app", description: "Build a React and TypeScript to-do list with filters, keyboard-accessible controls and no any types." },
      { id: "fe-a3", level: "advanced", title: "Server-rendered catalogue", description: "Create a Next.js catalogue that fetches on the server and uses one small client component for filtering." }
    ],
    projectSlugs: ["design-system-component-library", "custom-kanban-board-engine", "interactive-form-builder-engine", "developer-portfolio-cms-platform"]
  },
  {
    id: "dr-backend",
    slug: "backend",
    title: "Backend Developer",
    summary: "Build and secure HTTP services with Node.js, Express and FastAPI, then design them to scale.",
    docsTitle: "Node.js API documentation",
    docsUrl: "https://nodejs.org/api/",
    topics: [
      { id: "nodejs", title: "Node.js", level: "beginner", summary: "Runtime basics, modules, the event loop and the built-in http module.", resources: [R.nodeHttp, R.nodeEvents, R.rmBackend] },
      { id: "rest-apis", title: "REST APIs", level: "beginner", summary: "Resources, HTTP methods, status codes and idempotency.", resources: [R.mdnHttp, R.mdnMethods] },
      { id: "express", title: "Express.js", level: "intermediate", summary: "Routing, middleware chains and centralised error handling.", resources: [R.expressRouting, R.expressMiddleware, R.expressErrors] },
      { id: "fastapi", title: "FastAPI", level: "intermediate", summary: "Typed request bodies, dependency injection and automatic API docs.", resources: [R.fastapiFirst, R.fastapiBody, R.fastapiDeps] },
      { id: "authentication", title: "Authentication", level: "intermediate", summary: "Password storage, sessions, tokens and safe login flows.", resources: [R.mdnAuth, R.owaspAuth, R.fastapiSecurity] },
      { id: "backend-architecture", title: "Backend architecture", level: "advanced", summary: "Layering, caching, queues, scaling and failure handling.", resources: [R.systemDesign] },
      { id: "api-security", title: "API and session security", level: "advanced", summary: "Session lifecycle, REST hardening and input validation at the boundary.", resources: [R.owaspSession, R.owaspRest, R.nextRoutes] }
    ],
    paidCourses: [],
    interviewQuestions: [
      { id: "be-q1", level: "beginner", question: "What makes a PUT request idempotent while POST usually is not?", hint: "Repeating PUT leaves the same final state; POST may create another resource." },
      { id: "be-q2", level: "beginner", question: "How does Node.js handle many connections on a single thread?", hint: "Non-blocking I/O with an event loop and callbacks or promises." },
      { id: "be-q3", level: "intermediate", question: "What is middleware order in Express and why does it matter?", hint: "Handlers run in registration order; auth must run before the routes it protects." },
      { id: "be-q4", level: "intermediate", question: "How should passwords be stored?", hint: "Salted, slow, adaptive hashing such as bcrypt or argon2; never reversible encryption." },
      { id: "be-q5", level: "advanced", question: "How would you keep an API available when a downstream service is slow?", hint: "Timeouts, retries with backoff, circuit breakers, caching and queues." },
      { id: "be-q6", level: "advanced", question: "Compare cookie sessions and bearer tokens.", hint: "Revocation, CSRF exposure, storage location and horizontal scaling." }
    ],
    assignments: [
      { id: "be-a1", level: "beginner", title: "Notes API with the http module", description: "Serve create, list and delete endpoints for notes using only Node.js built-ins and correct status codes." },
      { id: "be-a2", level: "intermediate", title: "Authenticated Express API", description: "Add signup, login and a protected route with validated input and hashed passwords." },
      { id: "be-a3", level: "advanced", title: "Rate-limited job service", description: "Design an API that accepts jobs, queues them and exposes status, with limits and structured errors." }
    ],
    projectSlugs: ["scalable-rest-api-with-jwt-rbac", "url-shortener-analytics-service", "distributed-job-queue-dashboard", "type-safe-rest-client-generator"]
  },
  {
    id: "dr-programming",
    slug: "programming",
    title: "Programming Languages",
    summary: "Learn Python, Java and C++ with the official language references and a focus on problem solving.",
    docsTitle: "Python documentation",
    docsUrl: "https://docs.python.org/3/",
    topics: [
      { id: "python", title: "Python", level: "beginner", summary: "Syntax, control flow, functions, modules and errors.", resources: [R.pyTutorial] },
      { id: "python-data-structures", title: "Python data structures", level: "beginner", summary: "Lists, tuples, sets and dictionaries, and when to use each.", resources: [R.pyData] },
      { id: "java", title: "Java", level: "intermediate", summary: "Static typing, classes, interfaces, collections and the JVM model.", resources: [R.openjdk, R.rmJava] },
      { id: "python-classes", title: "Python classes", level: "intermediate", summary: "Classes, inheritance, iterators and generators.", resources: [R.pyClasses] },
      { id: "cpp", title: "C++", level: "advanced", summary: "Value semantics, RAII, templates and the standard library.", resources: [R.cppGuidelines] },
      { id: "python-asyncio", title: "Concurrency with asyncio", level: "advanced", summary: "Coroutines, tasks and structuring concurrent I/O.", resources: [R.pyAsyncio] }
    ],
    paidCourses: [],
    interviewQuestions: [
      { id: "pg-q1", level: "beginner", question: "What is the difference between a list and a tuple in Python?", hint: "Mutability, hashability and typical use." },
      { id: "pg-q2", level: "beginner", question: "Why can dictionary lookups be treated as constant time?", hint: "Hash tables with average O(1) access and collision handling." },
      { id: "pg-q3", level: "intermediate", question: "How do interfaces differ from abstract classes in Java?", hint: "Multiple implementation, default methods and shared state." },
      { id: "pg-q4", level: "intermediate", question: "What is a Python generator and why use one?", hint: "Lazy iteration that keeps memory use flat." },
      { id: "pg-q5", level: "advanced", question: "What does RAII mean in C++?", hint: "Resource lifetime tied to object lifetime, released in destructors." },
      { id: "pg-q6", level: "advanced", question: "When does asyncio help and when does it not?", hint: "Helps I/O-bound work, not CPU-bound loops on a single thread." }
    ],
    assignments: [
      { id: "pg-a1", level: "beginner", title: "Word frequency counter", description: "Read a text file in Python and print the ten most common words using a dictionary." },
      { id: "pg-a2", level: "intermediate", title: "Library catalogue model", description: "Model books, members and loans with classes, then implement the same model in Java." },
      { id: "pg-a3", level: "advanced", title: "Concurrent link checker", description: "Check many URLs concurrently with asyncio and compare it with a C++ thread-pool version." }
    ],
    projectSlugs: ["custom-git-implementation-in-ts", "realtime-log-aggregator-cli"]
  },
  {
    id: "dr-database",
    slug: "database",
    title: "Database Engineer",
    summary: "Query, model, index and protect data in PostgreSQL and MongoDB.",
    docsTitle: "PostgreSQL documentation",
    docsUrl: "https://www.postgresql.org/docs/current/",
    topics: [
      { id: "sql", title: "SQL", level: "beginner", summary: "SELECT, joins, grouping, subqueries and set operations.", resources: [R.pgQueries, R.rmSql] },
      { id: "postgresql", title: "PostgreSQL", level: "beginner", summary: "Install, connect, create tables and run first queries.", resources: [R.pgStart] },
      { id: "database-design", title: "Database design", level: "intermediate", summary: "Keys, constraints, normalisation and relationships.", resources: [R.pgDdl] },
      { id: "indexing", title: "Indexing", level: "intermediate", summary: "B-tree and other index types, and reading query plans.", resources: [R.pgIndexes, R.mongoIndexes] },
      { id: "mongodb", title: "MongoDB", level: "intermediate", summary: "Documents, collections and CRUD operations.", resources: [R.mongoIntro, R.mongoCrud] },
      { id: "transactions", title: "Transactions", level: "advanced", summary: "ACID, isolation levels and concurrency control.", resources: [R.pgTx, R.pgMvcc] },
      { id: "mongodb-modeling", title: "MongoDB data modeling", level: "advanced", summary: "Embed or reference, and design schemas around access patterns.", resources: [R.mongoModeling] }
    ],
    paidCourses: [],
    interviewQuestions: [
      { id: "db-q1", level: "beginner", question: "What is the difference between INNER JOIN and LEFT JOIN?", hint: "Left join keeps unmatched rows from the left table with NULLs." },
      { id: "db-q2", level: "beginner", question: "What does a primary key guarantee?", hint: "Uniqueness and non-null identity of each row." },
      { id: "db-q3", level: "intermediate", question: "When can an index make a query slower overall?", hint: "Write overhead, low selectivity columns and unused indexes." },
      { id: "db-q4", level: "intermediate", question: "When would you embed documents rather than reference them in MongoDB?", hint: "Data read together, bounded size and one owner." },
      { id: "db-q5", level: "advanced", question: "Explain a lost update and one way to prevent it.", hint: "Row locks, serializable isolation or optimistic version checks." },
      { id: "db-q6", level: "advanced", question: "What does MVCC change for readers and writers?", hint: "Readers see a snapshot and do not block writers." }
    ],
    assignments: [
      { id: "db-a1", level: "beginner", title: "Reporting queries", description: "Load a small sales dataset and write queries for totals per month and top customers." },
      { id: "db-a2", level: "intermediate", title: "Normalise and index", description: "Normalise a flat orders table to third normal form and add indexes justified by EXPLAIN output." },
      { id: "db-a3", level: "advanced", title: "Concurrent transfers", description: "Write a transfer routine, run it concurrently and show how each isolation level behaves." }
    ],
    projectSlugs: ["multi-tenant-ecommerce-inventory-db", "url-shortener-analytics-service"]
  },
  {
    id: "dr-devops",
    slug: "devops-cloud",
    title: "DevOps and Cloud",
    summary: "Version control, containers, automated pipelines and cloud fundamentals.",
    docsTitle: "Docker documentation",
    docsUrl: "https://docs.docker.com/",
    topics: [
      { id: "git", title: "Git", level: "beginner", summary: "Commits, branches, merges and rebasing.", resources: [R.gitTutorial, R.proGit] },
      { id: "github", title: "GitHub", level: "beginner", summary: "Repositories, pull requests, reviews and issues.", resources: [R.ghWhat] },
      { id: "docker", title: "Docker", level: "intermediate", summary: "Images, containers, Dockerfiles and Compose.", resources: [R.dockerfile, R.dockerCompose, R.dockerEngine] },
      { id: "cicd", title: "CI/CD", level: "intermediate", summary: "Automate tests and deployments with pipelines.", resources: [R.ghActions, R.rmDevops] },
      { id: "aws", title: "AWS", level: "advanced", summary: "Core services, identity and access, and shared responsibility.", resources: [R.awsDocs] },
      { id: "cloud-fundamentals", title: "Cloud fundamentals", level: "advanced", summary: "Regions, scaling, managed services and cost trade-offs.", resources: [R.awsDocs, R.systemDesign] }
    ],
    paidCourses: [],
    interviewQuestions: [
      { id: "do-q1", level: "beginner", question: "What is the difference between merge and rebase?", hint: "Merge keeps history with a merge commit; rebase rewrites commits onto a new base." },
      { id: "do-q2", level: "beginner", question: "Why use pull requests instead of pushing to main?", hint: "Review, automated checks and a traceable change history." },
      { id: "do-q3", level: "intermediate", question: "How do image layers affect build time?", hint: "Layer caching; order instructions from least to most frequently changing." },
      { id: "do-q4", level: "intermediate", question: "What should a CI pipeline run before a merge?", hint: "Build, tests, lint and dependency checks, ideally in parallel." },
      { id: "do-q5", level: "advanced", question: "What does the shared responsibility model mean?", hint: "Provider secures the platform; you secure configuration, data and access." },
      { id: "do-q6", level: "advanced", question: "How would you roll out a change with low risk?", hint: "Staged or canary release with monitoring and a fast rollback." }
    ],
    assignments: [
      { id: "do-a1", level: "beginner", title: "Branching workflow", description: "Create a repository, make a feature branch, open a pull request and resolve a deliberate conflict." },
      { id: "do-a2", level: "intermediate", title: "Containerise an app", description: "Write a Dockerfile and Compose file for an app plus its database, with a CI workflow that builds and tests it." },
      { id: "do-a3", level: "advanced", title: "Deployment plan", description: "Document how you would deploy the app on a cloud provider, including identity, scaling and rollback." }
    ],
    projectSlugs: ["realtime-log-aggregator-cli", "distributed-job-queue-dashboard"]
  },
  {
    id: "dr-computer-science",
    slug: "computer-science",
    title: "Computer Science Fundamentals",
    summary: "Object-oriented design, databases, operating systems, networks and system design.",
    docsTitle: "Operating Systems: Three Easy Pieces",
    docsUrl: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
    topics: [
      { id: "oop", title: "OOP", level: "beginner", summary: "Encapsulation, inheritance, polymorphism and composition.", resources: [R.pyClasses, R.rmCs] },
      { id: "computer-networks", title: "Computer Networks", level: "beginner", summary: "Layers, addressing, TCP, DNS and HTTP.", resources: [R.mdnHttp, R.kurose] },
      { id: "dbms", title: "DBMS", level: "intermediate", summary: "Relational model, keys, normalisation and query processing.", resources: [R.pgDdl, R.pgIndexes] },
      { id: "operating-systems", title: "Operating Systems", level: "intermediate", summary: "Processes, scheduling, memory and file systems.", resources: [R.ostep] },
      { id: "system-design", title: "System Design", level: "advanced", summary: "Load balancing, caching, sharding and consistency trade-offs.", resources: [R.systemDesign] },
      { id: "dbms-concurrency", title: "Transactions and concurrency control", level: "advanced", summary: "ACID, isolation levels and multiversion concurrency.", resources: [R.pgTx, R.pgMvcc] }
    ],
    paidCourses: [],
    interviewQuestions: [
      { id: "cs-rq1", level: "beginner", question: "Explain polymorphism with a concrete example.", hint: "Same call, different behaviour chosen by the object's type." },
      { id: "cs-rq2", level: "beginner", question: "What happens between typing a URL and seeing a page?", hint: "DNS, TCP and TLS, HTTP request, response and rendering." },
      { id: "cs-rq3", level: "intermediate", question: "What is the difference between a process and a thread?", hint: "Separate address spaces versus shared memory in one process." },
      { id: "cs-rq4", level: "intermediate", question: "Why normalise a schema, and when would you denormalise?", hint: "Avoid update anomalies; trade for read speed in measured cases." },
      { id: "cs-rq5", level: "advanced", question: "How would you design a rate limiter?", hint: "Token or sliding window counters, shared store, and failure behaviour." },
      { id: "cs-rq6", level: "advanced", question: "Describe how a database prevents dirty reads.", hint: "Isolation levels backed by locks or multiversion snapshots." }
    ],
    assignments: [
      { id: "cs-a1", level: "beginner", title: "Shape hierarchy", description: "Model shapes with an interface and two implementations, then replace inheritance with composition." },
      { id: "cs-a2", level: "intermediate", title: "Tiny shell", description: "Write a shell that runs commands, handles pipes and reports exit codes." },
      { id: "cs-a3", level: "advanced", title: "Design a URL shortener", description: "Write a design document covering storage, id generation, caching and capacity estimates." }
    ],
    projectSlugs: ["url-shortener-analytics-service", "custom-git-implementation-in-ts", "collaborative-markdown-workspace"]
  }
];

export function getDevRoadmaps(): DevRoadmap[] {
  return DEV_ROADMAPS;
}

export function getDevRoadmapBySlug(slug: string): DevRoadmap | undefined {
  return DEV_ROADMAPS.find(r => r.slug === slug);
}

export function getDevRoadmapById(id: string): DevRoadmap | undefined {
  return DEV_ROADMAPS.find(r => r.id === id);
}

export function isDevRoadmapTopic(roadmapId: string, topicId: string): boolean {
  return Boolean(getDevRoadmapById(roadmapId)?.topics.some(t => t.id === topicId));
}

export function getTopicsByLevel(roadmap: DevRoadmap, level: DevRoadmapLevel): DevRoadmapTopic[] {
  return roadmap.topics.filter(t => t.level === level);
}

/** Percentage (0 to 100) of the roadmap's topics found in completedTopicIds. */
export function getRoadmapProgressPercent(roadmap: DevRoadmap, completedTopicIds: readonly string[]): number {
  if (roadmap.topics.length === 0) return 0;
  const done = new Set(completedTopicIds);
  const count = roadmap.topics.filter(t => done.has(t.id)).length;
  return Math.round((count / roadmap.topics.length) * 100);
}

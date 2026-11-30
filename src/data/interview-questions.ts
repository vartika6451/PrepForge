import type { InterviewQuestion } from "@/types";

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // JavaScript Questions
  {
    id: "iq-js-1",
    slug: "closures-in-javascript",
    title: "What is a Closure, and how is it used in production JavaScript?",
    technologySlug: "javascript",
    topic: "Closures",
    difficulty: "Medium",
    explanation:
      "A closure is the combination of a function bundled together (enclosed) with references to its surrounding state (the lexical environment). In JavaScript, every function retains access to the scope in which it was declared, even when that function is invoked outside of its original lexical scope.\n\nIn production, closures are used for data privacy (encapsulating state that cannot be touched from outside), function currying and partial application, memoization caches, and factory functions.",
    codeExample: `function createRateLimiter(maxCalls: number, windowMs: number) {
  let callTimestamps: number[] = []; // Enclosed private state

  return function attemptCall(): boolean {
    const now = Date.now();
    // Prune timestamps older than windowMs
    callTimestamps = callTimestamps.filter(time => now - time < windowMs);

    if (callTimestamps.length < maxCalls) {
      callTimestamps.push(now);
      return true; // Allowed
    }
    return false; // Rate limited
  };
}

const limiter = createRateLimiter(3, 1000);
console.log(limiter()); // true
console.log(limiter()); // true
console.log(limiter()); // true
console.log(limiter()); // false (rate limited)`,
    outputPrediction: "true\ntrue\ntrue\nfalse",
    keyTakeaways: [
      "Functions preserve references to outer variables, not static value copies.",
      "Variables are kept in heap memory as long as the inner closure function is referenced.",
      "Beware of accidental memory leaks if long-lived closures capture large outer data structures."
    ],
    relatedQuestionSlugs: ["event-loop-microtasks-macrotasks", "debouncing-and-throttling"]
  },
  {
    id: "iq-js-2",
    slug: "event-loop-microtasks-macrotasks",
    title: "Explain the JavaScript Event Loop, Microtasks, and Macrotasks",
    technologySlug: "javascript",
    topic: "Event Loop",
    difficulty: "Hard",
    explanation:
      "JavaScript is single-threaded, with a call stack, a heap, a microtask queue (Promises, queueMicrotask, MutationObserver), and a macrotask/task queue (setTimeout, setInterval, setImmediate, I/O).\n\nWhen the call stack empties, the event loop drains the entire microtask queue before fetching the next macrotask. Any microtask scheduled while processing microtasks is executed in the same iteration, which can starve macrotasks if an infinite microtask chain is created.",
    codeExample: `console.log("1: Synchronous start");

setTimeout(() => {
  console.log("2: Macrotask (setTimeout)");
}, 0);

Promise.resolve()
  .then(() => {
    console.log("3: Microtask 1");
  })
  .then(() => {
    console.log("4: Microtask 2");
  });

console.log("5: Synchronous end");`,
    outputPrediction: `1: Synchronous start
5: Synchronous end
3: Microtask 1
4: Microtask 2
2: Macrotask (setTimeout)`,
    keyTakeaways: [
      "Synchronous code in the call stack runs first to completion.",
      "Microtasks (Promise callbacks) run immediately after call stack empties and before any macrotask.",
      "All microtasks must finish before the browser renders or processes the next macrotask."
    ],
    relatedQuestionSlugs: ["closures-in-javascript", "promises-vs-async-await"]
  },
  {
    id: "iq-js-3",
    slug: "debouncing-and-throttling",
    title: "Implement Debounce and Throttle from scratch and explain their differences",
    technologySlug: "javascript",
    topic: "Performance & Polyfills",
    difficulty: "Medium",
    explanation:
      "Debounce delays the invocation of a function until a specified period of silence has elapsed since the last time it was called. It is ideal for search auto-complete inputs or window resizing.\n\nThrottle limits the maximum rate of invocation, ensuring the function runs at most once in a specified time window, regardless of how many times the trigger occurs. It is ideal for scroll handlers, infinite feeds, or mouse tracking.",
    codeExample: `// Debounce implementation
function debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (...args: Parameters<T>) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}

// Throttle implementation
function throttle<T extends (...args: any[]) => void>(fn: T, limit: number) {
  let inThrottle = false;
  return function (...args: Parameters<T>) {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}`,
    outputPrediction: "Debounce triggers only after typing pauses; Throttle triggers steadily every X milliseconds.",
    keyTakeaways: [
      "Debounce resets its internal timer on every invocation.",
      "Throttle locks invocation until a cooldown duration passes.",
      "Both rely on closures to store the timer/cooldown state across calls."
    ],
    relatedQuestionSlugs: ["closures-in-javascript"]
  },
  {
    id: "iq-js-4",
    slug: "this-keyword-binding-rules",
    title: "How does the 'this' keyword work in JavaScript, and what are its 4 binding rules?",
    technologySlug: "javascript",
    topic: "The this keyword",
    difficulty: "Medium",
    explanation:
      "The value of 'this' is determined at call-time (execution context), not declaration-time (except for arrow functions):\n\n1. Default Binding: In non-strict mode, global object (window/global); in strict mode, undefined.\n2. Implicit Binding: When a function is called as an object method (obj.fn()), 'this' points to obj.\n3. Explicit Binding: Using .call(), .apply(), or .bind() explicitly specifies the context.\n4. New Binding: When invoked with the 'new' keyword, 'this' refers to the newly instantiated instance.\n\nArrow functions do NOT have their own 'this'; they inherit it lexically from their enclosing scope.",
    codeExample: `const obj = {
  name: "PrepForge",
  regularFn() {
    console.log("regular:", this.name);
  },
  arrowFn: () => {
    console.log("arrow:", this?.name);
  }
};

obj.regularFn(); // "regular: PrepForge"
obj.arrowFn();   // "arrow: undefined" (or global)

const detached = obj.regularFn;
detached(); // undefined (in strict mode)`
  ,
    outputPrediction: `regular: PrepForge
arrow: undefined
TypeError: Cannot read properties of undefined (reading 'name')`,
    keyTakeaways: [
      "Arrow functions cannot be bound with .call, .apply, or .bind; their this is strictly lexical.",
      "Detaching a method loses implicit binding, reverting to default binding (undefined in strict mode).",
      "Function constructors with 'new' override implicit and explicit bindings."
    ],
    relatedQuestionSlugs: ["prototypes-and-prototypal-inheritance"]
  },
  {
    id: "iq-js-5",
    slug: "prototypes-and-prototypal-inheritance",
    title: "How does Prototypal Inheritance work in JavaScript vs Classical OOP?",
    technologySlug: "javascript",
    topic: "Prototypes and Inheritance",
    difficulty: "Medium",
    explanation:
      "JavaScript does not have traditional classes underneath. Classes introduced in ES6 are syntactic sugar over prototypal delegation. Every JavaScript object has an internal slot called [[Prototype]] (accessible via Object.getPrototypeOf(obj) or __proto__).\n\nWhen a property or method is accessed on an object and is not found on that instance, the JS engine traverses up the prototype chain until it finds the property or reaches null (Object.prototype.__proto__ is null).",
    codeExample: `function Developer(name: string) {
  this.name = name;
}

Developer.prototype.code = function () {
  return \`\${this.name} is building features\`;
};

const dev = new (Developer as any)("Vartika");

console.log(dev.hasOwnProperty("name")); // true (own property)
console.log(dev.hasOwnProperty("code")); // false (inherited on prototype)
console.log(dev.code()); // "Vartika is building features"
console.log(Object.getPrototypeOf(dev) === Developer.prototype); // true`,
    outputPrediction: `true
false
Vartika is building features
true`,
    keyTakeaways: [
      "Prototypes enable memory sharing: all instances share the exact same method function instance on Developer.prototype.",
      "The prototype chain lookup is dynamic: modifying the prototype updates all instances immediately.",
      "Object.create(proto) allows direct prototype link establishment without invoking a constructor."
    ],
    relatedQuestionSlugs: ["this-keyword-binding-rules"]
  },

  // Node.js Questions
  {
    id: "iq-node-1",
    slug: "nodejs-event-loop-phases",
    title: "Detail the 6 phases of the Node.js libuv Event Loop and process.nextTick()",
    technologySlug: "nodejs",
    topic: "Event Loop and Asynchronous Operations",
    difficulty: "Hard",
    explanation:
      "Node.js event loop runs on libuv and cycles through 6 distinct phases in order:\n\n1. Timers: executes callbacks scheduled by setTimeout() and setInterval().\n2. Pending Callbacks: executes I/O callbacks deferred to the next loop iteration (e.g., system errors like ECONNREFUSED).\n3. Idle, Prepare: internal libuv use only.\n4. Poll: retrieves new I/O events, executes I/O callbacks, and blocks waiting for connections when appropriate.\n5. Check: executes callbacks registered via setImmediate().\n6. Close Callbacks: executes close events like socket.on('close').\n\nprocess.nextTick() is not part of the event loop proper; its queue is processed immediately after the current operation completes, regardless of the active phase.",
    codeExample: `setImmediate(() => {
  console.log("1: setImmediate (Check phase)");
});

setTimeout(() => {
  console.log("2: setTimeout (Timers phase)");
}, 0);

process.nextTick(() => {
  console.log("3: process.nextTick (Microtask boundary)");
});

Promise.resolve().then(() => {
  console.log("4: Promise microtask");
});`,
    outputPrediction: `3: process.nextTick (Microtask boundary)
4: Promise microtask
2: setTimeout (Timers phase)
1: setImmediate (Check phase)`,
    keyTakeaways: [
      "process.nextTick() fires before Promise microtasks, and microtasks fire before advancing to the next event loop phase.",
      "Inside an I/O cycle (e.g. fs.readFile), setImmediate() always executes before setTimeout(fn, 0).",
      "Recursive process.nextTick() can starve the event loop entirely, preventing any I/O from occurring."
    ],
    relatedQuestionSlugs: ["event-loop-microtasks-macrotasks", "streams-and-backpressure-in-nodejs"]
  },
  {
    id: "iq-node-2",
    slug: "streams-and-backpressure-in-nodejs",
    title: "How do Node.js Streams work, and how do you handle Backpressure?",
    technologySlug: "nodejs",
    topic: "Streams and Buffers",
    difficulty: "Hard",
    explanation:
      "Streams are collections of data that might not be available all at once and fit into memory sequentially. The 4 types are: Readable, Writable, Duplex, and Transform.\n\nBackpressure occurs when the consumer (Writable stream) is slower than the producer (Readable stream). If not regulated, unconsumed chunks accumulate in RAM, leading to memory bloat or out-of-memory crashes.\n\nBackpressure handling is achieved when writable.write(chunk) returns false (internal buffer reached highWaterMark). The readable stream should pause, listen for the 'drain' event on the writable, and resume reading only when drained.",
    codeExample: `import { createReadStream, createWriteStream } from "fs";
import { pipeline } from "stream/promises";

// Safe production pattern using stream pipeline
async function copyLargeFile(source: string, destination: string) {
  try {
    await pipeline(
      createReadStream(source),       // Fast producer
      createWriteStream(destination)  // Automatically coordinates backpressure & drain
    );
    console.log("Transfer finished without memory spikes.");
  } catch (err) {
    console.error("Stream pipeline failed:", err);
  }
}`,
    outputPrediction: "Transfer finished without memory spikes.",
    keyTakeaways: [
      "Use pipeline() from 'stream/promises' instead of .pipe() because pipeline guarantees cleanup and proper error forwarding.",
      "Default highWaterMark is 16KB for object mode and 64KB for byte streams.",
      "Backpressure coordination prevents Node.js processes from crashing on gigabyte-scale data transfers."
    ],
    relatedQuestionSlugs: ["nodejs-event-loop-phases"]
  },
  {
    id: "iq-node-3",
    slug: "worker-threads-vs-cluster-module",
    title: "Compare Worker Threads vs Cluster Module in Node.js for high concurrency",
    technologySlug: "nodejs",
    topic: "Worker Threads and Clustering",
    difficulty: "Hard",
    explanation:
      "The Cluster module forks the Node.js process into multiple separate operating system processes (one per CPU core) that share the same server port via OS socket sharing. Each worker has its own independent V8 instance, memory heap, and event loop. Processes communicate via IPC.\n\nWorker Threads ('worker_threads' module) spawn multiple threads within the same single OS process. They share the same process memory space and can share memory directly using SharedArrayBuffer without serialization overhead.\n\nRule of thumb: Use Cluster for horizontal scaling of I/O-bound web servers; use Worker Threads for CPU-bound computations (image processing, crypto hashing, complex sorting).",
    codeExample: `// Worker Thread example for CPU-intensive task
import { Worker, isMainThread, parentPort, workerData } from "worker_threads";

if (isMainThread) {
  const worker = new Worker(__filename, { workerData: { n: 42 } });
  worker.on("message", result => console.log("Calculated in background thread:", result));
} else {
  // Compute CPU heavy Fibonacci
  function fib(n: number): number {
    return n <= 1 ? n : fib(n - 1) + fib(n - 2);
  }
  const result = fib(workerData.n);
  parentPort?.postMessage(result);
}`,
    outputPrediction: "Calculated in background thread: 267914296",
    keyTakeaways: [
      "Cluster scales across cores for I/O requests with zero shared state.",
      "Worker Threads prevent CPU-intensive calculations from blocking the main thread event loop.",
      "SharedArrayBuffer with Atomics enables lock-free shared memory access between Worker Threads."
    ],
    relatedQuestionSlugs: ["nodejs-event-loop-phases"]
  },

  // React Questions
  {
    id: "iq-react-1",
    slug: "react-fiber-reconciliation-architecture",
    title: "How does React Fiber reconciliation work, and why was it introduced?",
    technologySlug: "react",
    topic: "Fiber Architecture",
    difficulty: "Hard",
    explanation:
      "The original React Stack reconciler was synchronous and recursive. Once a render started, it could not be interrupted, which dropped frames and made interfaces sluggish during heavy updates.\n\nReact Fiber is a reimplementation of the reconciler. Each React element is represented as a Fiber node in a singly linked tree (child, sibling, return pointers). This allows React to break rendering work into units of work that can be paused, prioritized, aborted, or resumed between browser animation frames (via Concurrent Mode / requestIdleCallback).",
    codeExample: `// Conceptual representation of a Fiber node structure
interface FiberNode {
  tag: number;              // Component type (Function, Host, etc.)
  key: string | null;
  stateNode: any;           // DOM node or class instance
  child: FiberNode | null;  // First child
  sibling: FiberNode | null;// Next sibling
  return: FiberNode | null; // Parent fiber
  pendingProps: any;
  memoizedState: any;       // Linked list of hook states
  lanes: number;            // Priority bitmask
  alternate: FiberNode | null; // Work-in-progress fiber link (double buffering)
}`,
    outputPrediction: "Fiber tree uses a double-buffering algorithm (current vs work-in-progress) before committing to DOM.",
    keyTakeaways: [
      "Fiber enables time-slicing and interruptible rendering.",
      "Double buffering: changes are prepared in the workInProgress tree and swapped in a single synchronous commit phase.",
      "Hooks are stored as a singly linked list inside fiber.memoizedState."
    ],
    relatedQuestionSlugs: ["react-server-components-vs-client-components"]
  },
  {
    id: "iq-react-2",
    slug: "useeffect-vs-uselayouteffect",
    title: "What is the difference between useEffect and useLayoutEffect?",
    technologySlug: "react",
    topic: "Hooks Lifecycle",
    difficulty: "Medium",
    explanation:
      "useEffect runs asynchronously after the browser paints screen changes. It does not block painting, making it optimal for data fetching, timers, and non-visual side effects.\n\nuseLayoutEffect runs synchronously immediately after DOM mutations but BEFORE the browser paints. It blocks visual paint, making it essential when measuring DOM dimensions (getBoundingClientRect) or adjusting scroll position to prevent visual flickering.",
    codeExample: `import { useState, useLayoutEffect, useRef } from "react";

function Tooltip({ targetRect }: { targetRect: DOMRect }) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    // Read DOM layout and recalculate synchronously BEFORE browser paints
    if (tooltipRef.current) {
      const height = tooltipRef.current.offsetHeight;
      setPosition({
        top: targetRect.top - height - 8,
        left: targetRect.left
      });
    }
  }, [targetRect]);

  return <div ref={tooltipRef} style={{ position: "fixed", ...position }}>Tooltip</div>;
}`,
    outputPrediction: "useLayoutEffect eliminates layout flicker by updating state before the browser paints pixels.",
    keyTakeaways: [
      "99% of side effects should use useEffect to keep rendering responsive.",
      "useLayoutEffect is reserved for layout measurements that immediately mutate state or DOM.",
      "In SSR (Server Side Rendering), useLayoutEffect produces warnings because server has no DOM."
    ],
    relatedQuestionSlugs: ["react-fiber-reconciliation-architecture"]
  },

  // Next.js Questions
  {
    id: "iq-next-1",
    slug: "react-server-components-vs-client-components",
    title: "How do React Server Components (RSC) work in Next.js App Router?",
    technologySlug: "nextjs",
    topic: "React Server Components",
    difficulty: "Medium",
    explanation:
      "In Next.js App Router, components are React Server Components by default. RSCs execute exclusively on the server and never ship their JavaScript bundles to the browser client. They can directly query databases, read the filesystem, and use heavy node libraries with zero client bundle impact.\n\nClient Components (declared with 'use client') are rendered on the server during SSR for initial HTML, then hydrated on the client with interactivity (useState, useEffect, event handlers). They represent leaves in the component tree.",
    codeExample: `// app/users/page.tsx (Server Component - 0 KB client JS)
import prisma from "@/lib/prisma";
import UserCardClient from "./UserCardClient";

export default async function UsersPage() {
  // Direct database query on server without an API route
  const users = await prisma.user.findMany();

  return (
    <div>
      <h1>Verified Users</h1>
      {users.map(user => (
        <UserCardClient key={user.id} user={user} />
      ))}
    </div>
  );
}`,
    outputPrediction: "Database query runs on server; client receives clean HTML and minimal interactive JS.",
    keyTakeaways: [
      "Server Components cannot use hooks (useState, useEffect) or browser event listeners.",
      "Client Components cannot import Server Components directly; they must receive them as children or props.",
      "RSC serialization uses a specialized JSON-like streaming format rather than plain HTML."
    ],
    relatedQuestionSlugs: ["react-fiber-reconciliation-architecture"]
  },

  // PostgreSQL & SQL Questions
  {
    id: "iq-pg-1",
    slug: "b-tree-vs-gin-indexes-postgresql",
    title: "When should you use B-Tree vs GIN (Generalized Inverted) indexes in PostgreSQL?",
    technologySlug: "postgresql",
    topic: "Database Indexing & Performance",
    difficulty: "Medium",
    explanation:
      "B-Tree is the default PostgreSQL index. It stores balanced hierarchical tree nodes suitable for equality (=) and range queries (<, <=, >, >=, BETWEEN) on scalar types like integers, timestamps, and strings.\n\nGIN (Generalized Inverted Index) is designed for composite values containing multiple internal elements, such as JSONB documents, arrays, full-text search (tsvector), and trigram similarity searches. Instead of indexing entire rows, GIN indexes each individual key/element within the item pointing back to the matching rows.",
    codeExample: `-- B-Tree index for scalar lookup
CREATE INDEX idx_users_email ON users(email);

-- GIN index for JSONB attribute searching
CREATE INDEX idx_products_attributes ON products USING GIN (attributes jsonb_path_ops);

-- Query benefiting from GIN:
EXPLAIN ANALYZE
SELECT * FROM products 
WHERE attributes @> '{"category": "electronics", "inStock": true}';`,
    outputPrediction: "Bitmap Index Scan using idx_products_attributes instead of Seq Scan over millions of rows.",
    keyTakeaways: [
      "B-Tree is ideal for single-value scalar comparisons and sorting (ORDER BY).",
      "GIN is ideal for multi-value types (JSONB, Arrays, Text Search) with containment operators (@>).",
      "GIN indexes have higher update/write overhead than B-Tree, so use fastupdate for high-write tables."
    ],
    relatedQuestionSlugs: ["system-design-database-sharding-vs-partitioning"]
  },

  // System Design Questions
  {
    id: "iq-sys-1",
    slug: "rate-limiter-algorithms-system-design",
    title: "Design a Distributed Rate Limiter: Compare Token Bucket vs Sliding Window Log",
    technologySlug: "system-design",
    topic: "Distributed Algorithms",
    difficulty: "Hard",
    explanation:
      "A rate limiter restricts the number of requests a client can make in a given period to prevent DDoS, abuse, and cascading service failures.\n\n1. Token Bucket: A central bucket holds tokens up to capacity C and refills at rate R tokens/sec. Each request consumes 1 token. It handles bursts gracefully and uses minimal memory (stores only timestamp and token count in Redis).\n\n2. Sliding Window Log: Logs exact timestamps in a Redis Sorted Set (ZSET). Counts entries within the sliding window [now - window, now]. Highly accurate with zero boundary edge-case issues, but consumes more memory per user.",
    codeExample: `// Token Bucket Lua script executed atomically in Redis
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])

local data = redis.call("HMGET", key, "tokens", "last_updated")
local tokens = tonumber(data[1]) or capacity
local last_updated = tonumber(data[2]) or now

-- Calculate refilled tokens
local delta = math.max(0, now - last_updated)
tokens = math.min(capacity, tokens + delta * refill_rate)

if tokens >= 1 then
  redis.call("HMSET", key, "tokens", tokens - 1, "last_updated", now)
  return 1 -- Allowed
else
  return 0 -- Rejected
end`,
    outputPrediction: "Atomic Redis Lua script prevents race conditions between distributed API servers.",
    keyTakeaways: [
      "Use Redis with Lua scripts to guarantee atomicity in distributed multi-server environments.",
      "Token Bucket is preferred in high-throughput systems due to O(1) space efficiency.",
      "Return standard HTTP headers: 429 Too Many Requests, Retry-After, X-RateLimit-Remaining."
    ],
    relatedQuestionSlugs: ["debouncing-and-throttling"]
  },

  // Java
  {
    id: "iq-java-1",
    slug: "jdk-jre-jvm-difference",
    title: "What is the difference between the JDK, the JRE and the JVM?",
    technologySlug: "java",
    topic: "Platform Basics",
    difficulty: "Easy",
    explanation:
      "Short answer: the JVM runs Java bytecode, the JRE is the JVM plus the standard class libraries, and the JDK is the JRE plus development tools such as the compiler.\n\nThe compiler (javac) turns .java source into platform-independent bytecode in .class files. Each operating system has its own JVM that loads that bytecode, verifies it, and executes it with an interpreter and a just-in-time (JIT) compiler. This split is why the same compiled program can run on different operating systems.\n\nIn an interview: mention that recent Java distributions ship only the JDK, so the separate JRE is mostly a historical distinction.",
    keyTakeaways: [
      "Source code compiles to bytecode, not to machine code.",
      "The JVM is platform specific, the bytecode is not.",
      "You need the JDK to compile, but only a runtime to run an existing program."
    ]
  },
  {
    id: "iq-java-2",
    slug: "equals-and-hashcode-contract",
    title: "Why must you override hashCode() whenever you override equals()?",
    technologySlug: "java",
    topic: "Collections",
    difficulty: "Medium",
    explanation:
      "Short answer: hash-based collections such as HashMap and HashSet use hashCode() to pick a bucket and equals() to compare entries in that bucket. If two equal objects return different hash codes, the collection looks in the wrong bucket and fails to find them.\n\nThe contract: equal objects must have equal hash codes. Unequal objects may share a hash code, but fewer collisions give better performance. Fields used in hashCode() should be the same fields used in equals(), and they should not change while the object is a key in a map.",
    codeExample: `import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

class Point {
  final int x;
  final int y;
  Point(int x, int y) { this.x = x; this.y = y; }

  @Override public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof Point)) return false;
    Point p = (Point) o;
    return x == p.x && y == p.y;
  }

  @Override public int hashCode() { return Objects.hash(x, y); }
}

class Demo {
  public static void main(String[] args) {
    Set<Point> set = new HashSet<>();
    set.add(new Point(1, 2));
    System.out.println(set.contains(new Point(1, 2)));
  }
}`,
    outputPrediction: "true (it would usually print false without the hashCode override)",
    keyTakeaways: [
      "Equal objects must produce equal hash codes.",
      "Use the same fields in equals() and hashCode().",
      "Mutating a key after inserting it into a HashMap can make it unreachable."
    ]
  },
  {
    id: "iq-java-3",
    slug: "string-immutability-and-string-pool",
    title: "Why are Strings immutable in Java, and what is the string pool?",
    technologySlug: "java",
    topic: "Core Language",
    difficulty: "Medium",
    explanation:
      "Short answer: a String cannot be changed after creation. Every operation such as concat or replace returns a new String.\n\nWhy it matters: immutability makes Strings safe to share between threads, safe to use as HashMap keys (the hash code can be cached), and safe to use for security-sensitive values like class names and file paths. It also allows the JVM to keep a pool of string literals so identical literals share one object.\n\nUse == to compare references and equals() to compare content. For heavy concatenation in a loop use StringBuilder, because each + on Strings creates a new object.",
    keyTakeaways: [
      "Literals with the same text point to one pooled instance.",
      "Always compare String content with equals().",
      "Use StringBuilder for repeated concatenation in loops."
    ]
  },
  {
    id: "iq-java-4",
    slug: "checked-vs-unchecked-exceptions",
    title: "What is the difference between checked and unchecked exceptions in Java?",
    technologySlug: "java",
    topic: "Exceptions",
    difficulty: "Easy",
    explanation:
      "Short answer: checked exceptions must be caught or declared with throws, and the compiler enforces it. Unchecked exceptions (subclasses of RuntimeException and Error) are not enforced.\n\nChecked exceptions such as IOException model failures a caller can reasonably recover from. Unchecked exceptions such as NullPointerException or IllegalArgumentException usually signal programming errors. Error types such as OutOfMemoryError signal conditions the program normally cannot handle.\n\nGood practice: do not swallow exceptions, add context when wrapping them, and use try-with-resources to close resources automatically.",
    keyTakeaways: [
      "Checked: enforced by the compiler. Unchecked: not enforced.",
      "Use try-with-resources for anything that implements AutoCloseable.",
      "Never catch an exception just to ignore it."
    ]
  },

  // TypeScript
  {
    id: "iq-ts-1",
    slug: "interface-vs-type-alias",
    title: "What is the difference between an interface and a type alias in TypeScript?",
    technologySlug: "typescript",
    topic: "Type System",
    difficulty: "Easy",
    explanation:
      "Short answer: both describe the shape of data and are interchangeable for plain object types. The differences are in what each can express.\n\nInterfaces can be extended with extends and can be merged by declaring the same name twice (declaration merging), which libraries use to augment global types. Type aliases can name any type, including unions, intersections, tuples and mapped or conditional types, which interfaces cannot.\n\nIn practice: pick one convention per codebase. Use interface for public object shapes that others may extend, and type for unions and computed types.",
    codeExample: `interface User { id: string; name: string }
interface Admin extends User { permissions: string[] }

type Id = string | number;
type Result<T> = { ok: true; value: T } | { ok: false; error: string };`,
    keyTakeaways: [
      "Only interfaces support declaration merging.",
      "Only type aliases can name unions and conditional types.",
      "Consistency inside a codebase matters more than the choice."
    ]
  },
  {
    id: "iq-ts-2",
    slug: "unknown-vs-any-vs-never",
    title: "Explain any, unknown and never in TypeScript",
    technologySlug: "typescript",
    topic: "Type System",
    difficulty: "Medium",
    explanation:
      "any turns off type checking for a value. You can read any property and call it as anything, so errors move to runtime.\n\nunknown is the type-safe counterpart. A value of type unknown can hold anything, but you must narrow it (typeof, instanceof, a type guard or schema validation) before using it.\n\nnever is the type with no values. It is the return type of a function that always throws, and it is what remains after a union has been narrowed completely, which makes it useful for exhaustiveness checks.",
    codeExample: `function parse(input: unknown): string {
  if (typeof input === "string") return input;
  throw new Error("Expected a string");
}

type Shape = { kind: "circle" } | { kind: "square" };
function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return 1;
    case "square": return 2;
    default: {
      const unreachable: never = s;
      return unreachable;
    }
  }
}`,
    keyTakeaways: [
      "Prefer unknown over any for values you do not control, such as parsed JSON.",
      "Assigning to never in a default branch makes the compiler flag a missing case.",
      "Validate external data at runtime, because types are erased after compilation."
    ]
  },
  {
    id: "iq-ts-3",
    slug: "generics-with-constraints",
    title: "What are generics, and how do constraints work?",
    technologySlug: "typescript",
    topic: "Generics",
    difficulty: "Medium",
    explanation:
      "Short answer: generics let a function or type work over many types while keeping the relationship between input and output types.\n\nWithout generics you would use any and lose information. With a type parameter T the compiler remembers what went in and what comes out. A constraint (T extends Something) limits the allowed types so the body can rely on certain properties.\n\nUseful companions: keyof for property names, default type parameters, and utility types such as Partial, Pick, Omit and Record.",
    codeExample: `function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: "Asha" };
const name = getProp(user, "name"); // string
// getProp(user, "email");  // compile error`,
    keyTakeaways: [
      "A type parameter keeps input and output types linked.",
      "extends constrains what callers may pass.",
      "keyof T extends gives type-safe property access."
    ]
  },
  {
    id: "iq-ts-4",
    slug: "discriminated-unions-and-narrowing",
    title: "What is a discriminated union and why is it useful?",
    technologySlug: "typescript",
    topic: "Type Narrowing",
    difficulty: "Medium",
    explanation:
      "Short answer: a discriminated union is a union of object types that all share a literal-typed property (the discriminant). Checking that property narrows the union to one member.\n\nThis models states precisely. For a request you might have loading, success with data, and error with a message. Each state carries only the fields that make sense for it, so impossible combinations such as loading with an error cannot be represented.\n\nCombined with an exhaustive switch and a never check, adding a new variant produces a compile error wherever it is not handled.",
    keyTakeaways: [
      "Use a literal field such as kind or status as the discriminant.",
      "Narrowing happens automatically in if and switch statements.",
      "Prefer unions over many optional fields to make impossible states unrepresentable."
    ]
  },

  // React
  {
    id: "iq-react-3",
    slug: "usememo-usecallback-when-to-use",
    title: "When should you use useMemo and useCallback?",
    technologySlug: "react",
    topic: "Performance",
    difficulty: "Medium",
    explanation:
      "Short answer: use them to keep a value or function identity stable between renders when that stability is needed, not by default.\n\nuseMemo caches the result of a calculation until its dependencies change. useCallback caches a function. They help in two situations: the calculation is genuinely expensive, or the value is passed to a memoized child (React.memo) or used as a dependency of another hook, where a new identity every render would cause extra work.\n\nThey have a cost (comparing dependencies, memory), so measure first. Also check whether the work can be avoided by moving state down or computing during render. Newer React tooling can memoize automatically, which reduces the need to write these by hand.",
    keyTakeaways: [
      "Memoization is a performance tool, not a correctness tool.",
      "Stable identities matter for memoized children and hook dependencies.",
      "Profile before adding useMemo or useCallback."
    ]
  },
  {
    id: "iq-react-4",
    slug: "keys-in-lists",
    title: "Why do list items need a key, and why is the array index a poor key?",
    technologySlug: "react",
    topic: "Reconciliation",
    difficulty: "Easy",
    explanation:
      "Short answer: a key lets React match each element in the new render with the one from the previous render, so it can update, move or remove the right one.\n\nIf you use the index and the list is reordered, filtered or has items inserted, the same index now refers to a different item. React then reuses the wrong component instance, which can show stale input values or mix up local state.\n\nUse a stable unique id from your data. Index keys are acceptable only for static lists that never reorder. Changing a component's key also forces React to reset its state, which is a handy way to reset a form.",
    keyTakeaways: [
      "Keys identify items between renders and must be unique among siblings.",
      "Index keys break when the list order changes.",
      "Changing a key remounts the component and resets its state."
    ]
  },

  // Next.js
  {
    id: "iq-next-2",
    slug: "static-vs-dynamic-rendering-nextjs",
    title: "How does Next.js decide between static and dynamic rendering?",
    technologySlug: "nextjs",
    topic: "Rendering",
    difficulty: "Medium",
    explanation:
      "Short answer: a route is rendered at build time (static) unless it uses something that depends on the incoming request, in which case it renders per request (dynamic).\n\nRequest-dependent APIs include reading cookies or headers, using search parameters, or fetching data with caching disabled. Dynamic segments such as [slug] can still be static if you list the values in generateStaticParams.\n\nWhy it matters: static output can be served from a CDN and is fastest. Use dynamic rendering for personalised or frequently changing data, and keep the request-specific part as small as possible so the rest of the page can stay cacheable.",
    keyTakeaways: [
      "Using request data (cookies, headers) makes a route dynamic.",
      "generateStaticParams pre-renders dynamic route segments.",
      "Keep personalised parts small to preserve caching benefits."
    ]
  },
  {
    id: "iq-next-3",
    slug: "server-actions-and-route-handlers",
    title: "Server Actions or Route Handlers: when do you use each in Next.js?",
    technologySlug: "nextjs",
    topic: "Data Mutations",
    difficulty: "Medium",
    explanation:
      "Short answer: use Server Actions for mutations triggered from your own UI, and Route Handlers when you need a real HTTP endpoint.\n\nServer Actions are functions that run on the server and can be called from forms or client components, which removes boilerplate for submit-and-revalidate flows. Route Handlers (route.ts) expose GET, POST and other methods at a URL, which suits webhooks, mobile clients, third-party integrations and public APIs.\n\nSecurity applies to both: treat every input as untrusted, validate it (for example with a schema), check authentication and authorisation inside the function, and never rely on the UI hiding a button.",
    keyTakeaways: [
      "Server Actions suit internal form and UI mutations.",
      "Route Handlers suit webhooks and external API consumers.",
      "Validate input and check permissions in both."
    ]
  },
  {
    id: "iq-next-4",
    slug: "middleware-and-route-protection",
    title: "How would you protect routes in a Next.js application?",
    technologySlug: "nextjs",
    topic: "Authentication",
    difficulty: "Hard",
    explanation:
      "Short answer: use several layers. A request-level check (middleware or proxy) redirects unauthenticated users early, and every server component, action and route handler that reads private data checks the session again.\n\nThe early check is a convenience that gives fast redirects. It must not be the only protection, because data access can happen through other paths such as API routes. The authoritative check belongs next to the data access, scoped to the current user (for example WHERE user_id = the session user).\n\nKeep the early check light: verify a signed cookie, not a database lookup, and keep the list of protected paths in one place.",
    keyTakeaways: [
      "Redirect early, authorise at the data access layer.",
      "Scope every private query by the session user id.",
      "Keep protected path rules in a single shared module."
    ]
  },

  // Node.js
  {
    id: "iq-node-4",
    slug: "error-handling-in-async-node",
    title: "How do you handle errors in asynchronous Node.js code?",
    technologySlug: "nodejs",
    topic: "Error Handling",
    difficulty: "Medium",
    explanation:
      "Short answer: with async/await use try/catch around awaited calls, and make sure every promise is either awaited or has a catch handler.\n\nA rejected promise nobody handles raises an unhandledRejection event, and in current Node versions that terminates the process by default. Callback-style APIs pass the error as the first argument, which you must check. Event emitters throw if an 'error' event has no listener.\n\nFor servers: centralise handling (an error middleware or wrapper), log with context, return safe messages to clients, and treat the process-level handlers as a last resort for logging before a controlled exit.",
    keyTakeaways: [
      "Every promise needs an await or a catch.",
      "Check the error argument in callbacks.",
      "Do not leak internal error details to API clients."
    ]
  },

  // Express
  {
    id: "iq-express-1",
    slug: "express-middleware-order",
    title: "How does middleware work in Express, and why does order matter?",
    technologySlug: "express",
    topic: "Middleware",
    difficulty: "Easy",
    explanation:
      "Short answer: middleware is a function (req, res, next) that runs in the order it is registered. Each one can change the request, end the response, or call next() to pass control on.\n\nBecause order is registration order, a body parser must come before routes that read req.body, an authentication middleware must come before the routes it protects, and error handlers must come last. A middleware that neither responds nor calls next() leaves the request hanging.\n\nCommon uses: logging, parsing, CORS, authentication, rate limiting and validation.",
    codeExample: `import express from "express";

const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  console.log(req.method, req.url);
  next();
});
app.get("/health", (_req, res) => res.json({ ok: true }));`,
    keyTakeaways: [
      "Middleware runs in the order it is registered.",
      "Call next() or send a response, never neither.",
      "Register error handlers after routes."
    ]
  },
  {
    id: "iq-express-2",
    slug: "express-error-handling-middleware",
    title: "How does error-handling middleware work in Express?",
    technologySlug: "express",
    topic: "Error Handling",
    difficulty: "Medium",
    explanation:
      "Short answer: an error-handling middleware has four parameters (err, req, res, next). Express recognises it by that arity and calls it when next(err) is called or a synchronous handler throws.\n\nIn Express 4, errors thrown inside async handlers are not caught automatically, so wrap handlers or call next(err) in a catch block. Express 5 forwards rejected promises from async handlers to the error handler.\n\nThe handler should log the error with context and send a consistent JSON body with an appropriate status code, without exposing stack traces in production.",
    codeExample: `import type { NextFunction, Request, Response } from "express";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}`,
    keyTakeaways: [
      "Four parameters mark a middleware as an error handler.",
      "Check which Express major version you use for async error behaviour.",
      "Return generic messages to clients and detailed logs to your logger."
    ]
  },
  {
    id: "iq-express-3",
    slug: "express-router-and-project-structure",
    title: "How do you structure a larger Express application?",
    technologySlug: "express",
    topic: "Architecture",
    difficulty: "Medium",
    explanation:
      "Short answer: split by feature and separate transport from business logic.\n\nUse express.Router() to group related routes and mount each router under a path prefix. Keep route handlers thin: they parse and validate input, call a service function, and map the result to a response. Services hold business rules, and a data layer holds queries. This makes the logic testable without starting a server.\n\nAlso keep configuration in one module that reads environment variables, create the app in a function (so tests can import it without listening on a port), and register shared middleware in a predictable order.",
    keyTakeaways: [
      "Routers group routes, services hold logic, a data layer holds queries.",
      "Export the app separately from app.listen for easier testing.",
      "Centralise configuration and validation."
    ]
  },
  {
    id: "iq-express-4",
    slug: "express-security-basics",
    title: "What security measures should an Express API have?",
    technologySlug: "express",
    topic: "Security",
    difficulty: "Hard",
    explanation:
      "Short answer: validate input, authenticate and authorise every request, limit abuse, and set safe defaults.\n\nValidate bodies, params and query strings against a schema and reject unknown shapes. Use parameterised queries to prevent SQL injection. Add rate limiting on login and other sensitive routes. Configure CORS to allow only known origins instead of a wildcard when credentials are used. Set security headers (the helmet package is a common choice), limit request body size, and hide implementation details such as the X-Powered-By header.\n\nStore secrets in environment variables, hash passwords with a slow algorithm such as bcrypt or argon2, and keep dependencies updated.",
    keyTakeaways: [
      "Validate everything that crosses the trust boundary.",
      "Use parameterised queries, rate limits and a strict CORS policy.",
      "Hash passwords with a slow, salted algorithm."
    ]
  },

  // Python
  {
    id: "iq-py-1",
    slug: "python-list-vs-tuple",
    title: "What is the difference between a list and a tuple in Python?",
    technologySlug: "python",
    topic: "Data Structures",
    difficulty: "Easy",
    explanation:
      "Short answer: a list is mutable and a tuple is immutable.\n\nYou can append to, remove from and reorder a list. A tuple cannot change after creation, so it can be used as a dictionary key or set member when its elements are hashable. Tuples suit fixed records such as coordinates or return values of several fields, and lists suit collections that grow or change.\n\nNote that immutability is shallow: a tuple holding a list still allows that inner list to change.",
    codeExample: `point = (3, 4)
names = ["asha"]
names.append("ravi")
lookup = {point: "origin-ish"}
print(lookup[(3, 4)], names)`,
    outputPrediction: "origin-ish ['asha', 'ravi']",
    keyTakeaways: [
      "Lists are mutable, tuples are not.",
      "Hashable tuples can be dictionary keys.",
      "A tuple that contains a mutable object is only shallowly immutable."
    ]
  },
  {
    id: "iq-py-2",
    slug: "python-gil-explained",
    title: "What is the GIL in CPython and how does it affect concurrency?",
    technologySlug: "python",
    topic: "Concurrency",
    difficulty: "Hard",
    explanation:
      "Short answer: the Global Interpreter Lock lets only one thread execute Python bytecode at a time in standard CPython.\n\nConsequences: threads do not speed up CPU-bound pure Python code, but they still help I/O-bound work because the lock is released while waiting on the network or disk. For CPU-bound work use multiprocessing (separate processes, each with its own interpreter) or native extensions that release the lock. asyncio gives cooperative concurrency in a single thread and fits many simultaneous network operations.\n\nRecent CPython versions are adding an optional free-threaded build, so check the version you target.",
    keyTakeaways: [
      "Threads help I/O-bound work, not CPU-bound pure Python.",
      "Use multiprocessing for CPU-bound parallelism.",
      "asyncio is single-threaded cooperative concurrency."
    ]
  },
  {
    id: "iq-py-3",
    slug: "python-decorators",
    title: "What is a decorator in Python and how do you write one?",
    technologySlug: "python",
    topic: "Functions",
    difficulty: "Medium",
    explanation:
      "Short answer: a decorator is a function that takes a function and returns a new function, usually adding behaviour before or after the original call. The @name syntax above a definition is shorthand for reassigning the name to the decorated result.\n\nWrite the wrapper with *args and **kwargs so it accepts any signature, and apply functools.wraps so the wrapped function keeps its name and docstring. Common uses are logging, timing, caching (functools.lru_cache), access checks and retries.",
    codeExample: `import functools
import time

def timed(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        print(fn.__name__, time.perf_counter() - start)
        return result
    return wrapper

@timed
def add(a, b):
    return a + b`,
    keyTakeaways: [
      "@decorator is equivalent to f = decorator(f).",
      "Use functools.wraps to preserve metadata.",
      "Decorators with arguments need one extra level of nesting."
    ]
  },
  {
    id: "iq-py-4",
    slug: "python-mutable-default-arguments",
    title: "Why is a mutable default argument a bug in Python?",
    technologySlug: "python",
    topic: "Functions",
    difficulty: "Medium",
    explanation:
      "Short answer: default values are evaluated once, when the function is defined, not on each call. A default list or dict is therefore shared between calls.\n\nIf the function mutates it, later calls see earlier changes. The usual fix is to use None as the default and create a new object inside the function.",
    codeExample: `def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item(1))
print(add_item(2))

def add_item_safe(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items`,
    outputPrediction: "[1]\n[1, 2]",
    keyTakeaways: [
      "Defaults are created once at definition time.",
      "Use None as a sentinel and build the object in the body.",
      "Immutable defaults such as numbers and strings are safe."
    ]
  },

  // FastAPI
  {
    id: "iq-fastapi-1",
    slug: "fastapi-pydantic-validation",
    title: "How does FastAPI validate requests and generate documentation?",
    technologySlug: "fastapi",
    topic: "Validation",
    difficulty: "Easy",
    explanation:
      "Short answer: FastAPI reads the Python type hints on your path operation function and uses Pydantic models to validate and convert incoming data.\n\nPath and query parameters are checked from their annotations, and a body is validated against a Pydantic model. Invalid input returns a 422 response describing which fields failed. The same type information is used to produce an OpenAPI schema, which powers the interactive docs that FastAPI serves, so documentation and behaviour stay in sync.",
    codeExample: `from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()

class Item(BaseModel):
    name: str = Field(min_length=1)
    price: float = Field(gt=0)

@app.post("/items")
def create_item(item: Item):
    return {"name": item.name, "price": item.price}`,
    keyTakeaways: [
      "Type hints drive validation, conversion and docs.",
      "Invalid requests get a 422 with field details.",
      "Use separate request and response models to avoid leaking fields."
    ]
  },
  {
    id: "iq-fastapi-2",
    slug: "fastapi-dependency-injection",
    title: "What is dependency injection in FastAPI and why use it?",
    technologySlug: "fastapi",
    topic: "Dependencies",
    difficulty: "Medium",
    explanation:
      "Short answer: you declare a function with Depends(), and FastAPI calls it for each request and passes the result into your path operation.\n\nTypical uses are a database session, the current authenticated user, pagination parameters, or permission checks. Dependencies can depend on other dependencies, and a dependency written with yield can run cleanup code after the response, such as closing a session. In tests you can override a dependency, which makes it easy to substitute a fake database or user.",
    codeExample: `from fastapi import Depends, FastAPI, HTTPException

app = FastAPI()

def get_current_user(token: str = "") -> str:
    if token != "secret":
        raise HTTPException(status_code=401, detail="Not authenticated")
    return "asha"

@app.get("/me")
def me(user: str = Depends(get_current_user)):
    return {"user": user}`,
    keyTakeaways: [
      "Depends() shares reusable logic across routes.",
      "yield-based dependencies handle setup and cleanup.",
      "Dependencies can be overridden in tests."
    ]
  },
  {
    id: "iq-fastapi-3",
    slug: "fastapi-async-vs-sync-endpoints",
    title: "When should a FastAPI endpoint be async def and when plain def?",
    technologySlug: "fastapi",
    topic: "Concurrency",
    difficulty: "Medium",
    explanation:
      "Short answer: use async def when the code awaits non-blocking libraries, and plain def when it calls blocking code.\n\nFastAPI runs async def endpoints directly on the event loop, so a blocking call inside one (a synchronous database driver, time.sleep, a CPU-heavy loop) stalls every other request. Plain def endpoints are run in a worker thread pool, so blocking work there does not freeze the loop, though the pool has a limit.\n\nRule of thumb: if you are unsure whether a library is async-friendly, use plain def. For CPU-heavy work use a separate process or task queue.",
    keyTakeaways: [
      "Blocking calls inside async def block the whole event loop.",
      "Plain def endpoints run in a thread pool.",
      "Move CPU-heavy work to a worker process or queue."
    ]
  },
  {
    id: "iq-fastapi-4",
    slug: "fastapi-jwt-authentication",
    title: "How would you add JWT authentication to a FastAPI service?",
    technologySlug: "fastapi",
    topic: "Authentication",
    difficulty: "Hard",
    explanation:
      "Short answer: add a login route that verifies credentials and returns a signed, short-lived token, then a dependency that reads and verifies the token on protected routes.\n\nSteps: hash passwords with a slow algorithm, issue a token with a subject and expiry signed with a secret from the environment, and use FastAPI's OAuth2PasswordBearer helper to read the Authorization: Bearer header. The dependency decodes the token, rejects expired or invalid ones with 401, and loads the user. Authorisation (roles, ownership) is a separate check inside the dependency or endpoint.\n\nUse HTTPS, keep access tokens short-lived, and plan refresh and revocation if sessions must be ended early.",
    keyTakeaways: [
      "Verify the signature and expiry on every request.",
      "Keep the signing secret out of source code.",
      "Authentication identifies the user, authorisation decides access."
    ]
  },

  // SQL
  {
    id: "iq-sql-1",
    slug: "sql-joins-explained",
    title: "Explain INNER, LEFT, RIGHT and FULL OUTER joins",
    technologySlug: "sql",
    topic: "Joins",
    difficulty: "Easy",
    explanation:
      "Short answer: a join combines rows from two tables on a condition. The join type decides what happens to rows without a match.\n\nINNER JOIN keeps only matching rows. LEFT JOIN keeps every row from the left table and fills the right side with NULL when nothing matches. RIGHT JOIN is the mirror image. FULL OUTER JOIN keeps unmatched rows from both sides.\n\nA common use of LEFT JOIN is finding rows with no match: join and filter where the right key IS NULL.",
    codeExample: `-- customers with no orders
SELECT c.id, c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`,
    keyTakeaways: [
      "INNER keeps matches only; outer joins keep unmatched rows.",
      "Unmatched columns come back as NULL.",
      "Put filters on the right table in the ON clause to keep LEFT JOIN semantics."
    ]
  },
  {
    id: "iq-sql-2",
    slug: "where-vs-having",
    title: "What is the difference between WHERE and HAVING?",
    technologySlug: "sql",
    topic: "Aggregation",
    difficulty: "Easy",
    explanation:
      "Short answer: WHERE filters individual rows before grouping. HAVING filters groups after aggregation.\n\nBecause WHERE runs first, it cannot use aggregate functions such as COUNT or SUM. HAVING can. Filtering early with WHERE is usually faster since fewer rows reach the grouping step.",
    codeExample: `SELECT customer_id, COUNT(*) AS orders
FROM orders
WHERE status = 'paid'
GROUP BY customer_id
HAVING COUNT(*) >= 3;`,
    keyTakeaways: [
      "WHERE works on rows, HAVING works on groups.",
      "Aggregates are allowed in HAVING, not in WHERE.",
      "Filter with WHERE when you can to reduce work."
    ]
  },
  {
    id: "iq-sql-3",
    slug: "window-functions-basics",
    title: "What are window functions and when are they better than GROUP BY?",
    technologySlug: "sql",
    topic: "Window Functions",
    difficulty: "Medium",
    explanation:
      "Short answer: a window function computes a value across a set of related rows while keeping every row in the result. GROUP BY collapses rows into one per group.\n\nThe OVER clause defines the window: PARTITION BY splits rows into groups and ORDER BY sets the order inside each. Functions such as ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD and running SUM use it.\n\nTypical use: top N per group, running totals, and comparing a row with the previous one.",
    codeExample: `SELECT *
FROM (
  SELECT e.*,
         ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn
  FROM employees e
) t
WHERE rn <= 3;`,
    keyTakeaways: [
      "Window functions keep all rows; GROUP BY reduces them.",
      "PARTITION BY defines groups, ORDER BY defines order inside them.",
      "Filter on a window result by wrapping the query in a subquery or CTE."
    ]
  },
  {
    id: "iq-sql-4",
    slug: "sql-indexes-and-query-plans",
    title: "How do indexes speed up queries, and how do you check that one is used?",
    technologySlug: "sql",
    topic: "Indexing",
    difficulty: "Medium",
    explanation:
      "Short answer: an index is a sorted structure (commonly a B-tree) that lets the database find rows without scanning the whole table.\n\nIndexes help filters, joins and sorts on the indexed columns. They cost extra storage and slow writes because each insert or update must maintain them. In a composite index the column order matters: the index helps queries that use a leftmost prefix of its columns. Wrapping an indexed column in a function can stop the index from being used.\n\nCheck with EXPLAIN (or EXPLAIN ANALYZE in PostgreSQL) and look for an index scan instead of a sequential scan, keeping in mind that on tiny tables a full scan can be cheaper.",
    keyTakeaways: [
      "Indexes trade write cost and space for read speed.",
      "Composite index order follows the leftmost-prefix rule.",
      "Use EXPLAIN to verify the plan instead of guessing."
    ]
  },

  // DBMS
  {
    id: "iq-dbms-1",
    slug: "acid-properties",
    title: "What are the ACID properties of a database transaction?",
    technologySlug: "dbms",
    topic: "Transactions",
    difficulty: "Easy",
    explanation:
      "Short answer: Atomicity, Consistency, Isolation and Durability.\n\nAtomicity: a transaction either applies fully or not at all. Consistency: a transaction moves the database from one valid state to another, respecting constraints. Isolation: concurrent transactions do not see each other's partial work, to a degree set by the isolation level. Durability: once committed, data survives a crash, usually through a write-ahead log.\n\nExample: a bank transfer debits one account and credits another. If the credit fails, atomicity rolls back the debit.",
    keyTakeaways: [
      "ACID describes reliable transaction behaviour.",
      "Isolation is configurable and trades correctness for concurrency.",
      "Durability usually relies on a write-ahead log."
    ]
  },
  {
    id: "iq-dbms-2",
    slug: "normalization-1nf-2nf-3nf",
    title: "What is normalization? Explain 1NF, 2NF and 3NF",
    technologySlug: "dbms",
    topic: "Schema Design",
    difficulty: "Medium",
    explanation:
      "Short answer: normalization organises tables to reduce redundancy and update anomalies.\n\n1NF: each column holds a single atomic value and there are no repeating groups. 2NF: the table is in 1NF and every non-key column depends on the whole primary key (relevant for composite keys). 3NF: the table is in 2NF and non-key columns depend only on the key, not on other non-key columns (no transitive dependency).\n\nDenormalization is the deliberate reverse, used to avoid expensive joins in read-heavy systems at the cost of extra care on writes.",
    keyTakeaways: [
      "1NF atomic values, 2NF no partial dependency, 3NF no transitive dependency.",
      "Normalization reduces anomalies on insert, update and delete.",
      "Denormalize deliberately and only with a measured reason."
    ]
  },
  {
    id: "iq-dbms-3",
    slug: "isolation-levels-and-anomalies",
    title: "Explain transaction isolation levels and the anomalies they prevent",
    technologySlug: "dbms",
    topic: "Concurrency",
    difficulty: "Hard",
    explanation:
      "Short answer: isolation levels decide which concurrency anomalies are allowed.\n\nA dirty read sees uncommitted data from another transaction. A non-repeatable read gets different values when reading the same row twice. A phantom read gets different sets of rows when running the same range query twice.\n\nThe SQL standard levels are Read Uncommitted, Read Committed, Repeatable Read and Serializable, each preventing more anomalies than the one before. Actual behaviour differs by database: for example PostgreSQL implements Read Committed, Repeatable Read (snapshot based) and Serializable, and treats Read Uncommitted like Read Committed.\n\nHigher isolation means more blocking or more retries, so choose the lowest level that keeps your invariants safe.",
    keyTakeaways: [
      "Dirty, non-repeatable and phantom reads are the classic anomalies.",
      "Higher isolation costs concurrency.",
      "Check your database's documentation, since implementations differ."
    ]
  },
  {
    id: "iq-dbms-4",
    slug: "primary-vs-foreign-vs-unique-keys",
    title: "What is the difference between primary, foreign, unique and candidate keys?",
    technologySlug: "dbms",
    topic: "Keys and Constraints",
    difficulty: "Easy",
    explanation:
      "A candidate key is any minimal set of columns that uniquely identifies a row. The primary key is the candidate key chosen as the main identifier; it cannot be NULL and a table has only one. A unique key also enforces uniqueness but a table can have several, and they may allow NULL depending on the database.\n\nA foreign key is a column that references a key in another table and enforces referential integrity: you cannot reference a row that does not exist. ON DELETE actions such as CASCADE or RESTRICT define what happens to dependent rows.",
    keyTakeaways: [
      "One primary key per table, many unique constraints allowed.",
      "Foreign keys protect referential integrity.",
      "Choose ON DELETE behaviour deliberately."
    ]
  },

  // Operating Systems
  {
    id: "iq-os-1",
    slug: "process-vs-thread",
    title: "What is the difference between a process and a thread?",
    technologySlug: "operating-systems",
    topic: "Processes and Threads",
    difficulty: "Easy",
    explanation:
      "Short answer: a process is a running program with its own address space. A thread is a unit of execution inside a process.\n\nThreads of one process share the code, heap and open files but each has its own stack and registers. That makes communication between threads cheap but requires synchronisation to avoid races. Processes are isolated, so a crash in one does not corrupt another, but they need inter-process communication such as pipes or sockets to share data. Creating and switching processes costs more than threads.",
    keyTakeaways: [
      "Processes are isolated, threads share memory.",
      "Threads need locks or other synchronisation for shared data.",
      "Context switching between threads is cheaper than between processes."
    ]
  },
  {
    id: "iq-os-2",
    slug: "deadlock-conditions-and-prevention",
    title: "What is a deadlock and how can it be prevented?",
    technologySlug: "operating-systems",
    topic: "Synchronization",
    difficulty: "Medium",
    explanation:
      "Short answer: a deadlock is a state where a set of processes each hold a resource and wait for one held by another, so none can proceed.\n\nFour conditions must hold together (Coffman conditions): mutual exclusion, hold and wait, no preemption, and circular wait. Breaking any one prevents deadlock.\n\nPractical techniques: acquire locks in one global order (breaks circular wait), request all resources at once, use timeouts or try-lock and back off, or detect deadlock and abort a victim. Databases use detection and roll back one transaction.",
    keyTakeaways: [
      "Deadlock needs all four Coffman conditions.",
      "A consistent lock ordering is the simplest prevention.",
      "Timeouts and detection handle cases you cannot prevent."
    ]
  },
  {
    id: "iq-os-3",
    slug: "virtual-memory-and-paging",
    title: "How do virtual memory and paging work?",
    technologySlug: "operating-systems",
    topic: "Memory Management",
    difficulty: "Medium",
    explanation:
      "Short answer: each process sees its own virtual address space. The operating system and hardware map fixed-size virtual pages to physical frames using a page table.\n\nThe translation lookaside buffer (TLB) caches recent translations to make this fast. If a page is not in memory, a page fault occurs and the OS loads it from disk, possibly evicting another page. Benefits: isolation between processes, programs that use more memory than physically installed, and simpler allocation.\n\nHeavy paging activity causes thrashing, where the system spends more time swapping than doing useful work.",
    keyTakeaways: [
      "Page tables map virtual pages to physical frames.",
      "A page fault loads the missing page from disk.",
      "Thrashing means the working set does not fit in memory."
    ]
  },
  {
    id: "iq-os-4",
    slug: "cpu-scheduling-algorithms",
    title: "Compare common CPU scheduling algorithms",
    technologySlug: "operating-systems",
    topic: "Scheduling",
    difficulty: "Medium",
    explanation:
      "First Come First Served is simple but short jobs can wait behind a long one (convoy effect). Shortest Job First minimises average waiting time but needs run-time estimates and can starve long jobs. Round Robin gives each process a time quantum in turn, which suits interactive systems; a quantum that is too small wastes time on context switches and one that is too large behaves like FCFS. Priority scheduling runs the highest priority first and needs aging to prevent starvation.\n\nReal operating systems combine ideas, for example multilevel feedback queues.",
    keyTakeaways: [
      "FCFS is simple but suffers from the convoy effect.",
      "Round Robin trades fairness for context-switch overhead.",
      "Aging prevents starvation in priority scheduling."
    ]
  },

  // Computer Networks
  {
    id: "iq-cn-1",
    slug: "tcp-vs-udp",
    title: "What is the difference between TCP and UDP?",
    technologySlug: "computer-networks",
    topic: "Transport Layer",
    difficulty: "Easy",
    explanation:
      "Short answer: TCP is connection-oriented and reliable. UDP is connectionless and does not guarantee delivery.\n\nTCP sets up a connection with a handshake, numbers bytes, retransmits lost segments, keeps order and applies flow and congestion control. UDP sends independent datagrams with very little overhead, so it suits latency-sensitive uses where occasional loss is acceptable, such as DNS queries, real-time audio and video, and some games. Applications that need reliability over UDP must add it themselves.",
    keyTakeaways: [
      "TCP: reliable, ordered, more overhead.",
      "UDP: fast, no delivery guarantee.",
      "Choose by whether you value reliability or latency."
    ]
  },
  {
    id: "iq-cn-2",
    slug: "what-happens-when-you-type-a-url",
    title: "What happens when you type a URL into the browser and press Enter?",
    technologySlug: "computer-networks",
    topic: "Web Request Flow",
    difficulty: "Medium",
    explanation:
      "1. The browser parses the URL and checks its caches.\n2. DNS resolution turns the hostname into an IP address.\n3. A TCP connection is opened to that address (QUIC for HTTP/3), and for HTTPS a TLS handshake agrees on keys and verifies the certificate.\n4. The browser sends an HTTP request.\n5. The server (often behind a load balancer or CDN) processes it and returns a response.\n6. The browser parses HTML, requests CSS, JavaScript and images, builds the DOM, and renders the page.\n\nGood answers mention caching and connection reuse at several of these steps.",
    keyTakeaways: [
      "DNS, transport connection, TLS, HTTP, then rendering.",
      "CDNs and caches can shorten many steps.",
      "HTTPS adds a TLS handshake before the request."
    ]
  },
  {
    id: "iq-cn-3",
    slug: "http-methods-status-codes-https",
    title: "Explain common HTTP methods, status code classes and how HTTPS differs",
    technologySlug: "computer-networks",
    topic: "Application Layer",
    difficulty: "Easy",
    explanation:
      "Methods: GET reads, POST creates or triggers an action, PUT replaces, PATCH partially updates, DELETE removes. GET, PUT and DELETE are meant to be idempotent, meaning repeating them has the same effect as doing it once.\n\nStatus classes: 1xx informational, 2xx success, 3xx redirection, 4xx client error, 5xx server error.\n\nHTTPS is HTTP carried over TLS. It encrypts traffic, detects tampering and lets the client verify the server's identity through a certificate.",
    keyTakeaways: [
      "Know idempotency of each method.",
      "Status code first digit tells who is at fault.",
      "HTTPS adds encryption, integrity and server authentication."
    ]
  },
  {
    id: "iq-cn-4",
    slug: "osi-vs-tcp-ip-model",
    title: "Compare the OSI model and the TCP/IP model",
    technologySlug: "computer-networks",
    topic: "Network Models",
    difficulty: "Easy",
    explanation:
      "OSI has seven layers: physical, data link, network, transport, session, presentation, application. The TCP/IP model groups them into four or five: link, internet, transport and application.\n\nExamples: Ethernet and Wi-Fi at the link layer, IP at the internet (network) layer, TCP and UDP at the transport layer, and HTTP, DNS and SMTP at the application layer. OSI is mainly a teaching reference, while TCP/IP describes the protocols the internet actually uses.",
    keyTakeaways: [
      "OSI has 7 layers, TCP/IP has 4 or 5.",
      "Map each protocol to its layer.",
      "TCP/IP is the practical model."
    ]
  },

  // OOP
  {
    id: "iq-oop-1",
    slug: "four-pillars-of-oop",
    title: "What are the four pillars of object-oriented programming?",
    technologySlug: "oop",
    topic: "Fundamentals",
    difficulty: "Easy",
    explanation:
      "Encapsulation: bundle data with the methods that work on it and hide internal state behind a small public interface. Abstraction: expose what an object does and hide how. Inheritance: a class reuses and extends another class. Polymorphism: different types can be used through the same interface, and each provides its own behaviour.\n\nBe ready to give an example: a Shape interface with area(), implemented by Circle and Rectangle, lets calling code compute areas without knowing the concrete type.",
    keyTakeaways: [
      "Encapsulation hides state, abstraction hides complexity.",
      "Inheritance reuses code, polymorphism lets types be swapped.",
      "Illustrate each with a short concrete example."
    ]
  },
  {
    id: "iq-oop-2",
    slug: "composition-over-inheritance",
    title: "Why do many designers prefer composition over inheritance?",
    technologySlug: "oop",
    topic: "Design Principles",
    difficulty: "Medium",
    explanation:
      "Inheritance creates a tight, compile-time link between a subclass and its parent, so changes to the parent can break children and deep hierarchies become hard to follow. Composition builds behaviour by holding other objects and delegating to them, which can be swapped at run time and tested in isolation.\n\nUse inheritance when there is a true is-a relationship and the subclass can be used wherever the parent is expected. Use composition for has-a relationships and for sharing behaviour across unrelated types.",
    keyTakeaways: [
      "Inheritance couples classes tightly.",
      "Composition is flexible and easier to test.",
      "Inherit only for genuine is-a relationships."
    ]
  },
  {
    id: "iq-oop-3",
    slug: "solid-principles",
    title: "Explain the SOLID principles",
    technologySlug: "oop",
    topic: "Design Principles",
    difficulty: "Medium",
    explanation:
      "Single Responsibility: a class should have one reason to change. Open/Closed: open for extension, closed for modification, so add behaviour without editing tested code. Liskov Substitution: subtypes must be usable wherever the base type is expected without surprising callers. Interface Segregation: prefer small, focused interfaces over large ones. Dependency Inversion: depend on abstractions, not concrete classes, so implementations can be replaced.\n\nThey are guidelines, not laws. Over-applying them adds indirection, so apply them where change is likely.",
    keyTakeaways: [
      "S, O, L, I, D: one reason to change, extend not edit, substitutable subtypes, small interfaces, depend on abstractions.",
      "Use them to manage change, not as a checklist.",
      "Be ready with one example per principle."
    ]
  },
  {
    id: "iq-oop-4",
    slug: "overloading-vs-overriding",
    title: "What is the difference between method overloading and overriding?",
    technologySlug: "oop",
    topic: "Polymorphism",
    difficulty: "Easy",
    explanation:
      "Overloading: several methods with the same name but different parameter lists in the same class. It is resolved at compile time in languages like Java and C++ (compile-time polymorphism). Overriding: a subclass provides its own implementation of a method defined in its parent with the same signature. It is resolved at run time based on the actual object type (run-time polymorphism).\n\nNote that some languages, such as JavaScript and Python, do not support overloading by signature.",
    keyTakeaways: [
      "Overloading: same name, different parameters, compile time.",
      "Overriding: same signature in a subclass, run time.",
      "Not every language supports overloading."
    ]
  },

  // System Design
  {
    id: "iq-sys-2",
    slug: "caching-strategies",
    title: "Compare cache-aside, write-through and write-back caching",
    technologySlug: "system-design",
    topic: "Caching",
    difficulty: "Medium",
    explanation:
      "Cache-aside: the application checks the cache, on a miss reads the database and fills the cache. It is simple and tolerates cache failure, but data can be stale until it expires or is invalidated.\n\nWrite-through: every write goes to the cache and the database together. Reads are fresh, writes are slower.\n\nWrite-back: writes go to the cache first and are flushed to the database later. Writes are fast, but unflushed data is lost if the cache fails.\n\nAlso discuss expiry (TTL), eviction (for example LRU) and cache stampedes, where many requests refill the same missing key at once.",
    keyTakeaways: [
      "Cache-aside is the common default.",
      "Write-back is fastest but risks data loss.",
      "Plan invalidation, TTLs and stampede protection."
    ]
  },
  {
    id: "iq-sys-3",
    slug: "horizontal-vs-vertical-scaling-load-balancing",
    title: "Horizontal vs vertical scaling, and how load balancers help",
    technologySlug: "system-design",
    topic: "Scalability",
    difficulty: "Easy",
    explanation:
      "Vertical scaling adds resources to one machine. It is simple but has a ceiling and a single point of failure. Horizontal scaling adds more machines, which improves capacity and availability but requires stateless services or shared state.\n\nA load balancer spreads requests across instances using strategies such as round robin, least connections or hashing, and removes unhealthy instances using health checks. Keep session state out of the application servers (in a shared store or a signed token) so any instance can serve any request.",
    keyTakeaways: [
      "Vertical is simple, horizontal scales further.",
      "Stateless services are easier to scale horizontally.",
      "Health checks let the balancer route around failures."
    ]
  },
  {
    id: "iq-sys-4",
    slug: "sql-vs-nosql-and-cap-theorem",
    title: "How do you choose between SQL and NoSQL, and what does the CAP theorem say?",
    technologySlug: "system-design",
    topic: "Data Storage",
    difficulty: "Medium",
    explanation:
      "Relational databases give structured schemas, joins and strong transactions, which suit data with relationships and strict correctness. NoSQL stores (document, key-value, wide-column, graph) trade some of that for flexible schemas or easier horizontal scaling for specific access patterns. Choose from the access patterns and consistency needs, not from fashion.\n\nCAP theorem: when a network partition occurs, a distributed system must choose between consistency (every read sees the latest write) and availability (every request gets a response). Without a partition you can have both, so many systems tune the trade-off per operation.",
    keyTakeaways: [
      "Pick storage from access patterns and consistency needs.",
      "CAP is about behaviour during a network partition.",
      "Many real systems offer tunable consistency."
    ]
  },

  // REST APIs
  {
    id: "iq-rest-1",
    slug: "rest-principles-and-resource-design",
    title: "What makes an API RESTful, and how do you design resource URLs?",
    technologySlug: "rest-apis",
    topic: "API Design",
    difficulty: "Easy",
    explanation:
      "REST is an architectural style built around resources identified by URLs and manipulated through standard HTTP methods. Key constraints: client-server separation, statelessness (each request carries what the server needs), cacheability, and a uniform interface.\n\nDesign tips: use plural nouns for collections (/users, /users/42/orders), let the method express the action instead of putting verbs in the URL, return suitable status codes (201 for creation, 404 for missing, 409 for conflict), and keep response shapes consistent.",
    keyTakeaways: [
      "Nouns in URLs, actions in HTTP methods.",
      "Stateless requests make scaling easier.",
      "Use accurate status codes."
    ]
  },
  {
    id: "iq-rest-2",
    slug: "idempotency-in-http-apis",
    title: "What is idempotency and why does it matter for APIs?",
    technologySlug: "rest-apis",
    topic: "Reliability",
    difficulty: "Medium",
    explanation:
      "An operation is idempotent when doing it several times has the same effect as doing it once. GET, PUT and DELETE are defined as idempotent. POST is not, so a retried POST can create duplicates.\n\nThis matters because networks fail and clients retry. For operations such as payments, let the client send an idempotency key; the server stores the key with the result and returns the stored result if it sees the key again.",
    keyTakeaways: [
      "Retries are safe only for idempotent operations.",
      "Idempotency keys make POST safely retryable.",
      "Store the key together with the outcome."
    ]
  },
  {
    id: "iq-rest-3",
    slug: "pagination-filtering-and-versioning",
    title: "How do you design pagination, filtering and versioning for an API?",
    technologySlug: "rest-apis",
    topic: "API Design",
    difficulty: "Medium",
    explanation:
      "Pagination: offset-based (limit and offset) is simple but gets slower on deep pages and can skip or repeat items when data changes. Cursor-based pagination returns an opaque cursor for the next page and stays stable and fast on large sets. Always cap the maximum page size.\n\nFiltering and sorting: accept validated query parameters, only on fields you allow.\n\nVersioning: put a version in the path (/v1/) or a header, avoid breaking changes inside a version, and announce deprecations with a timeline.",
    keyTakeaways: [
      "Cursor pagination scales better than offset.",
      "Whitelist filter and sort fields.",
      "Avoid breaking changes within a version."
    ]
  },
  {
    id: "iq-rest-4",
    slug: "put-vs-patch-vs-post",
    title: "What is the difference between PUT, PATCH and POST?",
    technologySlug: "rest-apis",
    topic: "HTTP Methods",
    difficulty: "Easy",
    explanation:
      "POST creates a new resource or triggers a processing action, and is not idempotent. PUT replaces the entire resource at a known URL with the representation sent, and is idempotent. PATCH applies a partial update to part of a resource; whether repeating it has the same effect depends on how the patch is defined.\n\nIf a client sends PUT with a missing field, the usual meaning is that the field is removed or reset, so PATCH is the safer choice for changing one field.",
    keyTakeaways: [
      "PUT replaces, PATCH modifies part, POST creates or acts.",
      "PUT is idempotent, POST is not.",
      "Use PATCH for single-field updates."
    ]
  },

  // Authentication
  {
    id: "iq-auth-1",
    slug: "authentication-vs-authorization",
    title: "What is the difference between authentication and authorization?",
    technologySlug: "authentication",
    topic: "Fundamentals",
    difficulty: "Easy",
    explanation:
      "Authentication answers who you are. It verifies identity with a password, a one-time code, a passkey or a token. Authorization answers what you may do. It checks permissions for that identity, using roles, ownership rules or policies.\n\nAn API should do both on every request: a valid login does not mean the user may read another user's data. Return 401 when authentication is missing or invalid and 403 when the user is known but not allowed.",
    keyTakeaways: [
      "Authentication identifies, authorization permits.",
      "401 means not authenticated, 403 means not allowed.",
      "Check ownership on every data access."
    ]
  },
  {
    id: "iq-auth-2",
    slug: "jwt-vs-server-sessions",
    title: "JWT or server-side sessions: what are the trade-offs?",
    technologySlug: "authentication",
    topic: "Sessions and Tokens",
    difficulty: "Medium",
    explanation:
      "Server sessions store state on the server and give the browser an opaque id in a cookie. Revoking a session is easy because you delete it, but every request needs a lookup in a shared store.\n\nA JWT is a signed token holding claims. The server can verify it without a lookup, which suits distributed services, but it cannot be revoked before it expires unless you keep a deny list or use short lifetimes with refresh tokens. A JWT is signed, not encrypted by default, so do not put secrets in it.\n\nFor browsers, store the token in an HttpOnly, Secure, SameSite cookie so scripts cannot read it.",
    keyTakeaways: [
      "Sessions: easy to revoke. JWT: no lookup but hard to revoke.",
      "A JWT payload is readable by anyone who has it.",
      "Use HttpOnly, Secure and SameSite cookies in browsers."
    ]
  },
  {
    id: "iq-auth-3",
    slug: "password-storage-best-practices",
    title: "How should passwords be stored?",
    technologySlug: "authentication",
    topic: "Credentials",
    difficulty: "Medium",
    explanation:
      "Never store plain text or fast hashes such as plain SHA-256. Use a slow, salted password hashing algorithm designed for this: bcrypt, scrypt or Argon2. Each password gets a unique random salt (these libraries handle it) so identical passwords produce different hashes and precomputed tables are useless.\n\nAlso rate limit login attempts, return the same error for an unknown user and a wrong password, support multi-factor authentication where possible, and use constant-time comparison provided by the library.",
    keyTakeaways: [
      "Use bcrypt, scrypt or Argon2, never a plain fast hash.",
      "Unique salts defeat precomputed tables.",
      "Rate limit logins and avoid revealing which part was wrong."
    ]
  },
  {
    id: "iq-auth-4",
    slug: "oauth2-authorization-code-flow",
    title: "How does OAuth 2.0 authorization code flow work?",
    technologySlug: "authentication",
    topic: "OAuth",
    difficulty: "Hard",
    explanation:
      "Short answer: the app sends the user to the provider to sign in and consent, then exchanges a one-time code for tokens.\n\nSteps: the app redirects the browser to the provider's authorization endpoint with its client id, requested scopes, a redirect URI and a random state value. The user signs in and approves. The provider redirects back with a code and the state, which the app must check to prevent CSRF. The app then calls the token endpoint (from the server, or with PKCE for public clients) to exchange the code for an access token and optionally a refresh token.\n\nOAuth 2.0 is about delegated authorization. Sign-in with identity information is added by OpenID Connect on top of it.",
    keyTakeaways: [
      "Redirect, consent, code, then token exchange.",
      "Validate the state parameter and use PKCE for public clients.",
      "OpenID Connect adds identity on top of OAuth 2.0."
    ]
  },

  // HR
  {
    id: "iq-hr-1",
    slug: "tell-me-about-yourself",
    title: "Tell me about yourself",
    technologySlug: "hr",
    topic: "Introductions",
    difficulty: "Easy",
    explanation:
      "Aim for about 60 to 90 seconds with a present, past, future shape.\n\nPresent: your current role or studies and what you focus on. Past: one or two experiences or projects that built relevant skills, with a concrete result. Future: why this role and company fit what you want next.\n\nAvoid reciting your resume or personal details that are not relevant. Practise it aloud so it sounds natural, and tailor the last part to the job description.",
    keyTakeaways: [
      "Present, past, future in about a minute.",
      "Include one concrete result.",
      "Finish by linking to the role."
    ]
  },
  {
    id: "iq-hr-2",
    slug: "star-method-for-behavioral-questions",
    title: "How do you answer behavioral questions using the STAR method?",
    technologySlug: "hr",
    topic: "Behavioral",
    difficulty: "Medium",
    explanation:
      "STAR stands for Situation, Task, Action, Result.\n\nSituation and Task: set the context briefly and say what you were responsible for. Action: spend most of the time here, describing what you personally did and why, using I rather than we. Result: give the outcome with a number if you can, and what you learned.\n\nPrepare four to six stories (a conflict, a failure, a deadline, leadership, a technical challenge) that can be adapted to many questions.",
    keyTakeaways: [
      "Spend most of the answer on your own actions.",
      "Quantify results where possible.",
      "Prepare reusable stories in advance."
    ]
  },
  {
    id: "iq-hr-3",
    slug: "handling-failure-and-weakness-questions",
    title: "How do you answer questions about failure or weakness?",
    technologySlug: "hr",
    topic: "Self Awareness",
    difficulty: "Medium",
    explanation:
      "Interviewers look for honesty, ownership and growth. Pick a real but not disqualifying weakness or failure, explain your part in it without blaming others, and describe concrete steps you took to improve and what changed afterwards.\n\nAvoid clichés such as claiming to be a perfectionist, and avoid weaknesses that are central to the job. For example: missing a deadline because you under-estimated work, then starting to break tasks down and flag risks earlier.",
    keyTakeaways: [
      "Be honest and own your part.",
      "Show what you changed afterwards.",
      "Avoid clichés and core-skill weaknesses."
    ]
  },
  {
    id: "iq-hr-4",
    slug: "why-this-company-and-salary-expectations",
    title: "How do you answer 'Why this company?' and salary expectation questions?",
    technologySlug: "hr",
    topic: "Company Fit",
    difficulty: "Medium",
    explanation:
      "Why this company: research its product, users, engineering blog or open source work, and connect one or two specifics to your interests and skills. A generic answer about being a great place to work is easy to spot.\n\nSalary: research market ranges for the role, level and location before the call. If asked early, you can say you would like to learn more about the role and give a range based on your research. Be polite and clear, and consider the whole package, not only base pay.",
    keyTakeaways: [
      "Use specific facts about the company.",
      "Research salary ranges beforehand.",
      "Look at the whole compensation package."
    ]
  }
];

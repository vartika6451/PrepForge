"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Terminal, Code2, ArrowRight, ExternalLink, Sparkles, CheckCircle2 } from "lucide-react";
import { DifficultyBadge } from "./DifficultyBadge";
import { PlatformBadge } from "./PlatformBadge";

export function InteractiveConsole() {
  const [activeTab, setActiveTab] = useState<"pattern" | "interview" | "project">("pattern");

  return (
    <div className="w-full max-w-4xl mx-auto rounded-card border border-border bg-surface shadow-card overflow-hidden">
      {/* Console Top Window Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface-secondary">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-border inline-block" />
            <span className="w-3 h-3 rounded-full bg-border inline-block" />
            <span className="w-3 h-3 rounded-full bg-border inline-block" />
          </div>
          <span className="text-xs tabular-nums text-heading ml-2 flex items-center gap-1.5 font-semibold">
            <Terminal className="w-3.5 h-3.5 text-accent" />
            prepforge-interactive-workspace
          </span>
        </div>

        {/* Tab Switchers */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-canvas border border-border text-xs">
          <button
            onClick={() => setActiveTab("pattern")}
            type="button"
            className={`px-3 py-1 rounded-md font-medium transition cursor-pointer ${
              activeTab === "pattern"
                ? "bg-accent text-white shadow-xs"
                : "text-heading hover:text-heading hover:bg-surface-secondary"
            }`}
          >
            DSA Pattern
          </button>
          <button
            onClick={() => setActiveTab("interview")}
            type="button"
            className={`px-3 py-1 rounded-md font-medium transition cursor-pointer ${
              activeTab === "interview"
                ? "bg-accent text-white shadow-xs"
                : "text-heading hover:text-heading hover:bg-surface-secondary"
            }`}
          >
            Interview Question
          </button>
          <button
            onClick={() => setActiveTab("project")}
            type="button"
            className={`px-3 py-1 rounded-md font-medium transition cursor-pointer ${
              activeTab === "project"
                ? "bg-accent text-white shadow-xs"
                : "text-heading hover:text-heading hover:bg-surface-secondary"
            }`}
          >
            Project Spec
          </button>
        </div>
      </div>

      {/* Tab 1: DSA Pattern View */}
      {activeTab === "pattern" && (
        <div className="p-6 space-y-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs tabular-nums text-accent font-semibold uppercase tracking-wider">Pattern 03</span>
                <span className="text-border">•</span>
                <DifficultyBadge difficulty="Medium" />
              </div>
              <h3 className="text-xl font-bold text-heading mt-1">Sliding Window</h3>
            </div>
            <Link
              href="/dsa-patterns/sliding-window"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>Explore Full Pattern &amp; 5 Problems</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Clues */}
            <div className="p-4 rounded-xl bg-surface-secondary border border-border space-y-2.5">
              <span className="text-xs tabular-nums uppercase text-heading font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-accent" />
                How to recognize in interviews
              </span>
              <ul className="text-xs text-body space-y-1.5 list-disc list-inside leading-relaxed">
                <li>Problem targets continuous subarrays or contiguous substrings</li>
                <li>Requires finding the maximum/minimum length satisfying condition</li>
                <li>Avoids nested O(N²) scanning by sliding right &amp; left boundaries</li>
              </ul>
            </div>

            {/* Curated Sample Problem */}
            <div className="p-4 rounded-xl bg-surface-secondary border border-border space-y-2.5">
              <span className="text-xs tabular-nums uppercase text-heading font-semibold flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-accent" />
                Featured LeetCode Problem
              </span>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-heading">Longest Substring Without Repeating Characters</span>
                <PlatformBadge platform="LeetCode" />
              </div>
              <p className="text-xs text-body leading-relaxed">
                Track visited character indices in a Map. Jump left boundary past previous occurrence.
              </p>
              <a
                href="https://leetcode.com/problems/longest-substring-without-repeating-characters/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline pt-1"
              >
                <span>Open problem directly on LeetCode</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Interactive Code Trace Preview */}
          <div className="rounded-xl border border-border bg-code p-4 font-mono text-xs text-code-text overflow-x-auto">
            <span className="text-border">{"// Canonical Two-Pointer Sliding Window Template"}</span>
            <pre className="mt-2 text-code-text leading-relaxed">
{`function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0, maxLength = 0;

  for (let right = 0; right < s.length; right++) {
    const char = s[right];
    if (lastSeen.has(char) && lastSeen.get(char)! >= left) {
      left = lastSeen.get(char)! + 1; // Shrink window left boundary
    }
    lastSeen.set(char, right);
    maxLength = Math.max(maxLength, right - left + 1); // Expand window
  }
  return maxLength; // O(N) Time • O(min(N, M)) Space
}`}
            </pre>
          </div>
        </div>
      )}

      {/* Tab 2: Interview Question View */}
      {activeTab === "interview" && (
        <div className="p-6 space-y-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs tabular-nums text-accent font-semibold uppercase tracking-wider">JavaScript • Event Loop</span>
                <span className="text-border">•</span>
                <DifficultyBadge difficulty="Hard" />
              </div>
              <h3 className="text-xl font-bold text-heading mt-1">Microtasks vs Macrotasks Execution Order</h3>
            </div>
            <Link
              href="/interview-questions/javascript/event-loop-microtasks-macrotasks"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>View Deep Dive &amp; Output</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <p className="text-xs text-body leading-relaxed">
            The event loop drains the entire microtask queue (Promise callbacks, queueMicrotask) before picking the next macrotask (setTimeout, I/O). A recursive microtask queue will starve macrotasks indefinitely.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-code p-4 font-mono text-xs overflow-x-auto text-code-text">
              <span className="text-border">{"// Predict the console output"}</span>
              <pre className="mt-2 text-code-text leading-relaxed">
{`console.log("A");

setTimeout(() => console.log("B"), 0);

Promise.resolve().then(() => {
  console.log("C");
});

console.log("D");`}
              </pre>
            </div>

            <div className="p-4 rounded-xl bg-surface-secondary border border-border space-y-2">
              <span className="text-xs tabular-nums uppercase text-accent font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified Output Sequence
              </span>
              <div className="font-mono text-xs space-y-1.5 text-code-text bg-code p-3 rounded-lg border border-border">
                <div>1: <span className="font-bold text-white">A</span> (Synchronous stack)</div>
                <div>2: <span className="font-bold text-white">D</span> (Synchronous stack)</div>
                <div>3: <span className="text-accent-muted font-semibold">C</span> (Microtask queue drained first)</div>
                <div>4: <span className="text-accent-muted">B</span> (Macrotask timer queue)</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Project Spec View */}
      {activeTab === "project" && (
        <div className="p-6 space-y-5 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs tabular-nums text-accent font-semibold uppercase tracking-wider">Project Lab</span>
                <span className="text-border">•</span>
                <DifficultyBadge difficulty="Intermediate" />
              </div>
              <h3 className="text-xl font-bold text-heading mt-1">Enterprise REST API with Role-Based Access Control</h3>
            </div>
            <Link
              href="/projects/scalable-rest-api-with-jwt-rbac"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>View Milestones &amp; Arch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-surface-secondary border border-border">
              <span className="text-[11px] tabular-nums text-accent font-semibold uppercase">Phase 1</span>
              <p className="text-xs font-semibold text-heading mt-1">JWT Refresh Rotation</p>
              <p className="text-[11px] text-body mt-0.5 leading-relaxed">Argon2 + HttpOnly Cookies</p>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-secondary border border-border">
              <span className="text-[11px] tabular-nums text-accent font-semibold uppercase">Phase 2</span>
              <p className="text-xs font-semibold text-heading mt-1">Zod Middleware Pipeline</p>
              <p className="text-[11px] text-body mt-0.5 leading-relaxed">Strict Body &amp; Params validation</p>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-secondary border border-border">
              <span className="text-[11px] tabular-nums text-accent font-semibold uppercase">Phase 3</span>
              <p className="text-xs font-semibold text-heading mt-1">PostgreSQL Connection Pool</p>
              <p className="text-[11px] text-body mt-0.5 leading-relaxed">PostgreSQL &amp; RFC 7807 Errors</p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-body pt-2 border-t border-border/60">
            <span>Recommended Tech Stack: <strong className="text-heading">Express, Node.js, PostgreSQL, TypeScript, Zod</strong></span>
            <span className="tabular-nums text-accent font-medium">100% Resume Ready</span>
          </div>
        </div>
      )}

      {/* Console Bottom Bar */}
      <div className="px-4 py-2.5 border-t border-border bg-surface-secondary flex items-center justify-between text-[11px] text-body tabular-nums">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent" />
          Live interactive data engine running
        </span>
        <span className="text-heading font-medium">PrepForge Core v1.0</span>
      </div>
    </div>
  );
}

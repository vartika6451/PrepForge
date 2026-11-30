"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, ExternalLink } from "lucide-react";
import { usesSlimFooter } from "@/lib/auth/routes";

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterGroup {
  title: string;
  links: readonly FooterLink[];
}

const FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    title: "DSA Patterns",
    links: [
      { label: "Two Pointers", href: "/dsa-patterns/two-pointers" },
      { label: "Sliding Window", href: "/dsa-patterns/sliding-window" },
      { label: "Binary Search", href: "/dsa-patterns/binary-search" },
      { label: "Trees", href: "/dsa-patterns/trees" },
      { label: "Graphs", href: "/dsa-patterns/graphs" },
      { label: "Dynamic Programming", href: "/dsa-patterns/dynamic-programming" }
    ]
  },
  {
    title: "Developer Hub",
    links: [
      { label: "JavaScript Runtime", href: "/developer/javascript" },
      { label: "TypeScript Generics", href: "/developer/typescript" },
      { label: "React Fiber & Hooks", href: "/developer/react" },
      { label: "Next.js App Router", href: "/developer/nextjs" },
      { label: "Node.js Streams", href: "/developer/nodejs" },
      { label: "PostgreSQL & SQL", href: "/developer/postgresql" }
    ]
  },
  {
    title: "Practice",
    links: [
      { label: "Interview Questions", href: "/interview-questions" },
      { label: "Project Lab", href: "/projects" },
      { label: "Roadmaps", href: "/roadmaps" },
      { label: "Core CS & SQL", href: "/core-cs" }
    ]
  },
  {
    title: "Official Resources",
    links: [
      { label: "LeetCode", href: "https://leetcode.com", external: true },
      { label: "MDN Web Docs", href: "https://developer.mozilla.org", external: true }
    ]
  }
];

const LINK_CLASSES =
  "inline-flex items-center gap-1 text-sm text-body transition-colors motion-reduce:transition-none hover:text-accent-hover";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/welcome") return null;

  if (usesSlimFooter(pathname)) {
    return (
      <footer className="border-t border-border bg-surface-secondary text-body">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 text-xs sm:px-6 lg:px-8">
          <p className="whitespace-nowrap">&copy; PrepForge</p>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/dsa-patterns" className="whitespace-nowrap hover:text-accent-hover">
              DSA Patterns
            </Link>
            <Link href="/roadmaps" className="whitespace-nowrap hover:text-accent-hover">
              Roadmaps
            </Link>
            <Link href="/interview-questions" className="whitespace-nowrap hover:text-accent-hover">
              Interview Prep
            </Link>
            <Link href="/projects" className="whitespace-nowrap hover:text-accent-hover">
              Project Lab
            </Link>
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-border bg-surface-secondary text-body">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-14 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-6 lg:gap-x-8">
          <div className="col-span-2 space-y-4 md:col-span-3 lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-control bg-accent text-accent-text shadow-sm">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="tabular-nums text-base font-bold tracking-widest text-heading">PREPFORGE</span>
            </Link>
            <p className="tabular-nums text-xs font-semibold uppercase tracking-wider text-heading">
              BUILD SKILLS. CRACK INTERVIEWS.
            </p>
            <p className="max-w-xs text-sm leading-relaxed">
              Curated DSA patterns, developer roadmaps, interview questions and portfolio projects in one place.
            </p>
          </div>

          {FOOTER_GROUPS.map(group => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="mb-4 tabular-nums text-xs font-semibold uppercase tracking-wider text-heading">
                {group.title}
              </h2>
              <ul className="space-y-2.5">
                {group.links.map(link => (
                  <li key={link.href}>
                    {link.external ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASSES}>
                        <span>{link.label}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link href={link.href} className={LINK_CLASSES}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs sm:flex-row sm:items-center">
          <p className="tabular-nums font-semibold uppercase tracking-wider text-heading">
            LEARN · PRACTICE · BUILD
          </p>
          <p>&copy; PrepForge</p>
        </div>
      </div>
    </footer>
  );
}

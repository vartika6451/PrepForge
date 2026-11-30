"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ChevronRight,
  ArrowRight,
  RotateCcw,
  Sparkles,
  FileEdit,
} from "lucide-react";
import {
  useUserPracticeStore,
  getRevisionQueue,
} from "@/lib/web-dev-progress";
import type { WebDevQuestionSummary } from "@/types/web-dev";
import { PageHeader } from "@/components/ui/PageHeader";

interface WebDevHubHeaderProps {
  questions: WebDevQuestionSummary[];
}

export function WebDevHubHeader({ questions }: WebDevHubHeaderProps) {
  const store = useUserPracticeStore();
  const queue = getRevisionQueue(store);
  const dueCount = queue.dueNow.length;

  const unfinishedQuestion = useMemo(() => {
    const findQuestion = (slug: string) => questions.find((q) => q.slug === slug);

    if (store.lastUnfinishedSlug) {
      const q = findQuestion(store.lastUnfinishedSlug);
      if (q) return { question: q, isUnfinished: true };
    }

    const inProgressSlug = Object.keys(store.attempts).find(
      (slug) => store.attempts[slug].status === "in_progress"
    );
    if (inProgressSlug) {
      const q = findQuestion(inProgressSlug);
      if (q) return { question: q, isUnfinished: true };
    }

    if (store.lastVisitedSlug) {
      const q = findQuestion(store.lastVisitedSlug);
      if (q) return { question: q, isUnfinished: false };
    }

    return null;
  }, [questions, store.lastUnfinishedSlug, store.lastVisitedSlug, store.attempts]);

  return (
    <div className="space-y-4">
      {/* Breadcrumb & Navigation Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums text-body">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
          <Link href="/" className="hover:text-heading transition">
            PrepForge
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-body/80" />
          <span className="text-heading font-medium">Web Development</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Interview Round Link */}
          <Link
            href="/developer/interview"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-accent text-white hover:bg-accent-hover transition shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Quick Interview Round</span>
          </Link>

          {/* Revision Queue Link */}
          <Link
            href="/developer/revision"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-surface-secondary text-heading hover:bg-nav transition"
          >
            <RotateCcw className="w-3.5 h-3.5 text-accent-hover" />
            <span>
              Revision Queue
              {dueCount > 0 ? (
                <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-accent text-white font-semibold">
                  {dueCount}
                </span>
              ) : null}
            </span>
          </Link>
        </div>
      </div>

      {/* Main Title & Description */}
      <PageHeader
        eyebrow="Developer hub"
        title="Web Development"
        description="Curated technical interview practice across frontend, backend, and full-stack systems."
      />

      {/* Continue Practice Unobtrusive Banner */}
      {unfinishedQuestion && (
        <div className="mt-3 p-3.5 sm:p-4 rounded-xl border border-border bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-surface-secondary flex items-center justify-center text-accent-hover shrink-0">
              <FileEdit className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] tabular-nums uppercase tracking-wider text-body block">
                {unfinishedQuestion.isUnfinished ? "In Progress Draft" : "Resume Practice"}
              </span>
              <p className="text-sm font-semibold text-heading truncate">
                {unfinishedQuestion.question.title}
              </p>
            </div>
          </div>

          <Link
            href={`/developer/practice/${unfinishedQuestion.question.slug}`}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition shrink-0"
          >
            <span>Resume</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

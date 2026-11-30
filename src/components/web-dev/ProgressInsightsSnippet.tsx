"use client";

import React from "react";
import Link from "next/link";
import { BarChart2, ArrowRight, CheckCircle2, RotateCcw, BookOpen } from "lucide-react";
import { useUserPracticeStore } from "@/lib/web-dev-progress";
import { computeLearningInsights } from "@/lib/web-dev-insights";
import type { WebDevQuestionSummary } from "@/types/web-dev";

interface ProgressInsightsSnippetProps {
  questions: WebDevQuestionSummary[];
}

export function ProgressInsightsSnippet({ questions }: ProgressInsightsSnippetProps) {
  const store = useUserPracticeStore();
  const insights = computeLearningInsights(store, questions);

  const hasProgress =
    insights.totalAttempted > 0 ||
    insights.totalCompleted > 0 ||
    insights.totalMistakes > 0;

  if (!hasProgress) return null;

  return (
    <section
      aria-labelledby="insights-snippet-heading"
      className="p-4 sm:p-5 rounded-xl border border-border bg-surface flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
    >
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-2 text-[11px] tabular-nums uppercase tracking-wider text-accent-hover font-semibold">
          <BarChart2 className="w-3.5 h-3.5" />
          <span id="insights-snippet-heading">Learning Insights</span>
        </div>
        <h3 className="text-sm sm:text-base font-semibold text-heading">
          Personal Practice Readiness
        </h3>
        <p className="text-xs text-body max-w-xl leading-relaxed">
          Transparent metrics across self-assessment outcomes, topic breakdowns, and revision intervals.
        </p>

        {/* 3 Quick Metric Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1.5 text-xs tabular-nums text-heading">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-secondary border border-border">
            <CheckCircle2 className="w-3.5 h-3.5 text-accent-hover" />
            <span>{insights.totalCompleted} Completed</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-secondary border border-border">
            <RotateCcw className="w-3.5 h-3.5 text-accent-hover" />
            <span>{insights.dueRevisionCount} Due Revision</span>
          </span>
          {insights.totalMistakes > 0 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-secondary border border-border">
              <BookOpen className="w-3.5 h-3.5 text-body" />
              <span>{insights.totalMistakes} Mistakes</span>
            </span>
          )}
        </div>
      </div>

      <Link
        href="/developer/progress"
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-border bg-surface-secondary hover:bg-accent hover:text-white text-heading transition shrink-0 self-start md:self-center cursor-pointer"
      >
        <span>View Full Insights</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </section>
  );
}

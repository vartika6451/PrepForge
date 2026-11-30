"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  BarChart2,
  Target,
} from "lucide-react";
import { useUserPracticeStore } from "@/lib/web-dev-progress";
import { computeLearningInsights } from "@/lib/web-dev-insights";
import type { WebDevQuestionSummary } from "@/types/web-dev";
import {
  ModeBadge,
  TopicBadge,
} from "../WebDevBadges";

interface ProgressInsightsViewProps {
  questions: WebDevQuestionSummary[];
}

export function ProgressInsightsView({ questions }: ProgressInsightsViewProps) {
  const store = useUserPracticeStore();
  const insights = computeLearningInsights(store, questions);

  const hasAnyProgress =
    insights.totalAttempted > 0 ||
    insights.totalCompleted > 0 ||
    insights.totalMistakes > 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-10 animate-in fade-in duration-300">
      {/* Top Breadcrumb & Return to Library */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <Link
          href="/developer"
          className="inline-flex items-center gap-2 text-xs tabular-nums text-body hover:text-heading transition group"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-body group-hover:-translate-x-1 transition" />
          <span>Return to Hub</span>
        </Link>
        <span className="text-xs tabular-nums text-body">
          Derived from verified browser activity
        </span>
      </div>

      {/* Header Summary */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs tabular-nums bg-accent-muted/40 border border-accent/30 text-accent-hover">
          <BarChart2 className="w-3.5 h-3.5" />
          <span>Learning Analytics</span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-heading tracking-tight">
          Personal Progress & Learning Insights
        </h1>
        <p className="text-sm sm:text-base text-body max-w-3xl leading-relaxed">
          Transparent metrics based entirely on your real practice sessions, rubric self-checks, and spaced revision history.
        </p>
      </div>

      {!hasAnyProgress ? (
        /* Empty State for Fresh Users */
        <div className="p-8 sm:p-12 rounded-card border border-dashed border-border bg-surface text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-card bg-surface-secondary border border-border text-accent-hover mx-auto flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-base font-semibold text-heading">
              No practice activity recorded yet
            </h3>
            <p className="text-xs text-body leading-relaxed">
              Start practicing questions or try a Quick Interview Round. Detailed analytics, topic-level confidence distributions, and weak-area observations will automatically populate here.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/developer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-accent hover:bg-accent-hover text-white shadow-xs transition cursor-pointer"
            >
              <span>Explore Question Library</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/developer/interview"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold border border-border bg-surface-secondary hover:bg-nav text-heading transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent-hover" />
              <span>Start Quick Round</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Key Metric Overview Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-card border border-border bg-surface space-y-2 shadow-sm">
              <span className="text-xs tabular-nums text-body">Questions Attempted</span>
              <div className="text-2xl sm:text-3xl font-bold text-heading">
                {insights.totalAttempted}
                <span className="text-sm font-normal text-body ml-1">
                  / {insights.totalQuestions}
                </span>
              </div>
              <div className="w-full bg-surface-secondary rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-accent h-1.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.round(
                      (insights.totalAttempted / insights.totalQuestions) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="p-5 rounded-card border border-border bg-surface space-y-2 shadow-sm">
              <span className="text-xs tabular-nums text-body">Completed & Reviewed</span>
              <div className="text-2xl sm:text-3xl font-bold text-accent-hover">
                {insights.totalCompleted}
                <span className="text-sm font-normal text-body ml-1">
                  / {insights.totalQuestions}
                </span>
              </div>
              <div className="w-full bg-surface-secondary rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-accent h-1.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.round(
                      (insights.totalCompleted / insights.totalQuestions) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="p-5 rounded-card border border-border bg-surface space-y-2 shadow-sm">
              <span className="text-xs tabular-nums text-body">Due for Revision</span>
              <div className="text-2xl sm:text-3xl font-bold text-heading flex items-center justify-between">
                <span>{insights.dueRevisionCount}</span>
                {insights.dueRevisionCount > 0 && (
                  <Link
                    href="/developer/revision"
                    className="text-xs tabular-nums text-accent-hover hover:underline flex items-center gap-1 font-normal"
                  >
                    <span>Revise</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <div className="text-[11px] text-body">
                {insights.dueRevisionCount === 1
                  ? "1 challenge needs review"
                  : `${insights.dueRevisionCount} challenges need review`}
              </div>
            </div>

            <div className="p-5 rounded-card border border-border bg-surface space-y-2 shadow-sm">
              <span className="text-xs tabular-nums text-body">Mistakes Recorded</span>
              <div className="text-2xl sm:text-3xl font-bold text-heading flex items-center justify-between">
                <span>{insights.totalMistakes}</span>
                {insights.totalMistakes > 0 && (
                  <Link
                    href="/developer/revision"
                    className="text-xs tabular-nums text-accent-hover hover:underline flex items-center gap-1 font-normal"
                  >
                    <span>Journal</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
              <div className="text-[11px] text-body">
                Logged takeaways
              </div>
            </div>
          </div>

          {/* Meaningful Weak Areas / Targeted Observations */}
          {insights.weakAreas.length > 0 ? (
            <div className="p-6 rounded-card border border-border bg-surface-secondary/60 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs tabular-nums uppercase tracking-wider text-accent-hover font-semibold">
                <Sparkles className="w-4 h-4" />
                <span>Areas Needing Attention (Transparent Observations)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {insights.weakAreas.map((wa) => (
                  <div
                    key={wa.topicId}
                    className="p-4 rounded-xl border border-border bg-surface space-y-2 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <TopicBadge topicId={wa.topicId} />
                      <span className="text-[10px] tabular-nums text-body">
                        Sample size: {wa.sampleSize} questions
                      </span>
                    </div>
                    <p className="text-xs text-heading leading-relaxed font-medium">
                      {wa.text}
                    </p>
                    <Link
                      href={`/developer?topic=${wa.topicId}`}
                      className="inline-flex items-center gap-1.5 text-xs text-accent-hover hover:underline pt-1 transition font-medium"
                    >
                      <span>Practice {wa.topicName} questions</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-border bg-surface text-xs text-body flex items-center gap-2.5 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-accent-hover shrink-0" />
              <span>
                {insights.totalCompleted >= 3
                  ? "Great consistency! You have not shown a repeated pattern of difficulty in any single topic."
                  : "Topic observations will appear as you practice questions across different disciplines."}
              </span>
            </div>
          )}

          {/* Topic-by-Topic Breakdown */}
          <div className="space-y-4">
            <h2 className="text-sm tabular-nums uppercase tracking-wider text-body font-semibold">
              Topic Breakdown & Self-Reported Confidence
            </h2>

            <div className="space-y-3">
              {insights.topicInsights.map((ti) => {
                const percent = Math.round(
                  (ti.completed / ti.totalAvailable) * 100
                );

                return (
                  <div
                    key={ti.topicId}
                    className="p-4 sm:p-5 rounded-card border border-border bg-surface space-y-3 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <TopicBadge topicId={ti.topicId} />
                        <span className="text-xs sm:text-sm font-semibold text-heading">
                          {ti.topicName}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs tabular-nums">
                        <span className="text-body">
                          {ti.completed} of {ti.totalAvailable} completed
                        </span>
                        <span className="text-accent-hover font-semibold">
                          {percent}%
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-surface-secondary rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-accent h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    {/* Confidence Distribution Row & Observation */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs pt-1">
                      <p className="text-body">{ti.observation}</p>

                      <div className="flex items-center gap-2 shrink-0">
                        {ti.confidenceBreakdown.independent > 0 && (
                          <span className="px-2 py-0.5 rounded text-[10px] tabular-nums bg-surface-secondary text-accent-hover border border-border font-medium">
                            {ti.confidenceBreakdown.independent} independent
                          </span>
                        )}
                        {ti.confidenceBreakdown.hint > 0 && (
                          <span className="px-2 py-0.5 rounded text-[10px] tabular-nums bg-surface-secondary text-heading border border-border">
                            {ti.confidenceBreakdown.hint} hint used
                          </span>
                        )}
                        {ti.confidenceBreakdown.need_practice > 0 && (
                          <span className="px-2 py-0.5 rounded text-[10px] tabular-nums bg-accent-muted/40 text-heading border border-accent/40">
                            {ti.confidenceBreakdown.need_practice} need practice
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mode Distribution & Mistake Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Practice Format Breakdown */}
            <div className="p-5 rounded-card border border-border bg-surface space-y-4 shadow-sm">
              <h2 className="text-xs tabular-nums uppercase tracking-wider text-body font-semibold">
                Practice Format Distribution
              </h2>

              <div className="space-y-3">
                {(["explain", "debug", "build"] as const).map((m) => {
                  const stat = insights.modeDistribution[m];
                  const percent = Math.round((stat.completed / stat.total) * 100);

                  return (
                    <div key={m} className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <ModeBadge mode={m} />
                        <span className="tabular-nums text-body">
                          {stat.completed} / {stat.total} completed ({percent}%)
                        </span>
                      </div>
                      <div className="w-full bg-surface-secondary rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-accent h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Repeated Mistake Categories */}
            <div className="p-5 rounded-card border border-border bg-surface space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-xs tabular-nums uppercase tracking-wider text-body font-semibold">
                  Frequent Mistake Categories
                </h2>
                {insights.mistakeCategories.length > 0 && (
                  <Link
                    href="/developer/revision"
                    className="text-xs text-accent-hover hover:underline flex items-center gap-1 tabular-nums"
                  >
                    <span>View Journal</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>

              {insights.mistakeCategories.length === 0 ? (
                <div className="py-8 text-center text-xs text-body italic space-y-1">
                  <p>No mistakes recorded yet.</p>
                  <p>
                    Log learnings in the Mistake Journal during practice to identify recurring pitfalls.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {insights.mistakeCategories.map((item) => (
                    <div
                      key={item.category}
                      className="p-3 rounded-xl border border-border bg-surface-secondary/60 flex items-center justify-between text-xs"
                    >
                      <span className="text-heading font-medium">
                        {item.label}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[11px] tabular-nums bg-surface-secondary text-accent-hover border border-border font-semibold">
                        {item.count} {item.count === 1 ? "time" : "times"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity Timeline */}
          {insights.recentActivity.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm tabular-nums uppercase tracking-wider text-body font-semibold">
                Recent Practice Activity
              </h2>

              <div className="space-y-2.5">
                {insights.recentActivity.map((act) => (
                  <div
                    key={act.slug}
                    className="p-4 rounded-xl border border-border bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0">
                        {act.status === "completed" ? (
                          <CheckCircle2 className="w-4 h-4 text-accent-hover" />
                        ) : (
                          <RotateCcw className="w-4 h-4 text-body" />
                        )}
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <Link
                          href={`/developer/practice/${act.slug}`}
                          className="font-semibold text-heading hover:text-accent-hover transition truncate block"
                        >
                          {act.title}
                        </Link>
                        <div className="flex items-center gap-2 text-[11px] text-body">
                          <TopicBadge topicId={act.topic} />
                          <ModeBadge mode={act.mode} />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {act.confidence && (
                        <span className="text-[11px] tabular-nums text-body">
                          {act.confidence === "independent"
                            ? "Independent"
                            : act.confidence === "hint"
                            ? "Hint Used"
                            : "Needed Practice"}
                        </span>
                      )}
                      <Link
                        href={`/developer/practice/${act.slug}`}
                        className="p-1.5 rounded-lg text-body hover:text-heading hover:bg-surface-secondary transition"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

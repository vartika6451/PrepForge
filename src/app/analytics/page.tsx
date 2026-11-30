"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart2,
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  Award
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";

interface TopicStat {
  topic: string;
  solved_count: number;
  total_in_topic: number;
}

interface AnalyticsData {
  activeDays: number;
  tasks: { totalPlanned: number; totalCompleted: number; overallCompletionRate: number };
  dsaByDifficulty: { Easy: number; Medium: number; Hard: number };
  devCategories: { category: string; total: number; completed: number }[];
  weeklyHours: { label: string; hours: number; tasks: number }[];
  heatmap: { date: string; level: number; tasks: number; studyMinutes: number; dsaSolved: number }[];
  insights: { strongestTopics: TopicStat[]; weakestTopics: TopicStat[] };
}

async function loadAnalytics(): Promise<AnalyticsData | null> {
  const res = await fetch("/api/analytics");
  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error("Failed to load analytics");
  }
  return (await res.json()) as AnalyticsData;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Resolves to null when the session is no longer valid.
  const refresh = useCallback(async () => {
    try {
      const json = await loadAnalytics();
      if (json === null) {
        router.push("/login");
        return;
      }
      setData(json);
      setError(null);
    } catch (err) {
      console.error("Fetch analytics error:", err);
      setError("Unable to load your analytics. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    let cancelled = false;
    loadAnalytics()
      .then(json => {
        if (cancelled) return;
        if (json === null) {
          router.push("/login");
          return;
        }
        setData(json);
        setError(null);
      })
      .catch(err => {
        if (cancelled) return;
        console.error("Fetch analytics error:", err);
        setError("Unable to load your analytics. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  if (loading || authLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading analytics"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6"
      >
        <Skeleton className="h-28" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <StateMessage
          tone="error"
          title="Unable to display analytics"
          description={error ?? undefined}
          action={
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void refresh();
              }}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
            >
              Retry
            </button>
          }
        />
      </div>
    );
  }

  const { activeDays, tasks, dsaByDifficulty, devCategories, weeklyHours, heatmap, insights } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-2xl border border-border bg-surface shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-secondary border border-border text-accent-hover text-xs font-medium">
          <BarChart2 className="w-3.5 h-3.5" />
          <span>Real Database Analytics</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-heading tracking-tight">
          Performance & Consistency Insights
        </h1>
        <p className="text-xs sm:text-sm text-body max-w-2xl">
          Visual statistics calculated directly from your persistent activity logs, solved problems, and preparation schedule.
        </p>
      </div>

      {/* Top Level KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-border bg-surface">
          <div className="text-xs text-body">Total Active Days</div>
          <div className="text-2xl font-black text-heading font-mono mt-1">
            {activeDays} <span className="text-xs font-normal text-body font-sans">days</span>
          </div>
          <div className="text-[11px] text-status-success mt-1">Proven study routine</div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface">
          <div className="text-xs text-body">Task Completion Rate</div>
          <div className="text-2xl font-black text-heading font-mono mt-1">
            {tasks.overallCompletionRate}%
          </div>
          <div className="text-[11px] text-body mt-1">
            {tasks.totalCompleted} of {tasks.totalPlanned} tasks
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface">
          <div className="text-xs text-body">DSA Solved</div>
          <div className="text-2xl font-black text-heading font-mono mt-1">
            {dsaByDifficulty.Easy + dsaByDifficulty.Medium + dsaByDifficulty.Hard}
          </div>
          <div className="text-[10px] font-mono text-body mt-1">
            E: {dsaByDifficulty.Easy} • M: {dsaByDifficulty.Medium} • H: {dsaByDifficulty.Hard}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-surface">
          <div className="text-xs text-body">Mastered Dev Topics</div>
          <div className="text-2xl font-black text-heading font-mono mt-1">
            {devCategories.reduce((acc, c) => acc + c.completed, 0)}
          </div>
          <div className="text-[11px] text-status-info mt-1">Interview architecture</div>
        </div>
      </div>

      {/* 90-Day Activity Heatmap */}
      <div className="p-6 rounded-2xl border border-border bg-surface shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-accent-hover" />
            <h3 className="text-sm font-bold text-heading">90-Day Activity Heatmap</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-body">
            <span>Less</span>
            <span className="w-2.5 h-2.5 rounded-sm bg-surface-secondary border border-border" />
            <span className="w-2.5 h-2.5 rounded-sm bg-accent-muted" />
            <span className="w-2.5 h-2.5 rounded-sm bg-accent/60" />
            <span className="w-2.5 h-2.5 rounded-sm bg-accent" />
            <span className="w-2.5 h-2.5 rounded-sm bg-accent-hover" />
            <span>More</span>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div
          role="img"
          aria-label={`Activity heatmap for the last 90 days. ${heatmap.filter(c => c.level > 0).length} active days.`}
          className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto py-2"
        >
          {heatmap.map((cell) => {
            let bgClass = "bg-surface-secondary border border-border";
            if (cell.level === 1) bgClass = "bg-accent-muted border border-border";
            if (cell.level === 2) bgClass = "bg-accent/60 border border-border";
            if (cell.level === 3) bgClass = "bg-accent border border-border";
            if (cell.level === 4) bgClass = "bg-accent-hover border border-border";

            return (
              <div
                key={cell.date}
                className={`w-3.5 h-3.5 rounded-sm ${bgClass} transition`}
                title={`${cell.date}: ${cell.tasks} tasks done, ${cell.dsaSolved} DSA solved, ${cell.studyMinutes}m studied`}
              />
            );
          })}
        </div>
      </div>

      {/* Grid: Study Hours per Week & Topic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Study Hours */}
        <div className="p-6 rounded-2xl border border-border bg-surface shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent-hover" />
              <h3 className="text-sm font-bold text-heading">Study Hours by Week</h3>
            </div>
            <span className="text-[10px] font-mono text-body">Last 4 Weeks</span>
          </div>

          <div className="flex items-end justify-between gap-4 h-48 pt-6 px-4">
            {weeklyHours.map((w) => {
              const heightPercent = Math.min(100, Math.max(10, (w.hours / 25) * 100));
              return (
                <div key={w.label} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-[11px] font-mono text-body font-bold">{w.hours}h</div>
                  <div className="w-full bg-surface-secondary rounded-t-xl h-32 flex items-end p-1">
                    <div
                      className="w-full bg-accent rounded-t-lg transition-all duration-300"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <div className="text-xs font-mono text-body">{w.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Strongest & Weakest Topics Insight */}
        <div className="p-6 rounded-2xl border border-border bg-surface shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <Award className="w-4 h-4 text-status-warning" />
            <h3 className="text-sm font-bold text-heading">Pattern Strengths & Areas to Target</h3>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="font-semibold text-status-success flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Strongest Patterns (Most Practice Logged)</span>
              </div>
              {insights.strongestTopics.length === 0 ? (
                <div className="text-body pl-5">Solve more DSA problems to populate strength metrics.</div>
              ) : (
                <div className="space-y-1.5 pl-5">
                  {insights.strongestTopics.map((t) => (
                    <div key={t.topic} className="flex items-center justify-between text-body font-mono">
                      <span>{t.topic}</span>
                      <span className="text-status-success font-bold">{t.solved_count} solved</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="font-semibold text-status-warning flex items-center gap-1.5 mb-2">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Recommended Focus (Untackled Topics)</span>
              </div>
              {insights.weakestTopics.length === 0 ? (
                <div className="text-body pl-5">All core patterns have at least one solved problem!</div>
              ) : (
                <div className="space-y-1.5 pl-5">
                  {insights.weakestTopics.map((t) => (
                    <div key={t.topic} className="flex items-center justify-between text-body font-mono">
                      <span>{t.topic}</span>
                      <span className="text-body">0 of {t.total_in_topic} done</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

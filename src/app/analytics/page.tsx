"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  Award
} from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";

const AnalyticsCharts = dynamic(() => import("@/components/analytics/AnalyticsCharts"), {
  ssr: false,
  loading: () => <Skeleton className="h-64" />
});

const DISTRIBUTION_LABELS: Record<string, string> = {
  dsa: "DSA problems",
  core_cs: "Core CS and SQL",
  interview: "Interview questions revised",
  roadmap: "Roadmap topics",
  projects: "Projects completed"
};

interface TopicStat {
  topic: string;
  solved_count: number;
  total_in_topic: number;
}

interface AnalyticsData {
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  questionsCompleted: number;
  completedByType: Record<string, number>;
  topics: { completed: number; total: number };
  interview: { revised: number; total: number; percent: number };
  projects: { completed: number; total: number };
  learningDistribution: { key: string; count: number; percent: number }[];
  monthlyConsistency: { month: string; activeDays: number; elapsedDays: number; percent: number }[];
  weeklyActivity: { date: string; day: string; tasks: number; dsa: number; minutes: number }[];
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
      <Container className="py-8 md:py-10">
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading analytics"
        className="space-y-6"
      >
        <Skeleton className="h-28" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
      </Container>
    );
  }

  if (error || !data) {
    return (
      <Container size="prose" className="py-20">
        <StateMessage
          tone="error"
          title="Unable to display analytics"
          description={error ?? undefined}
          action={
            <Button
              type="button"
              onClick={() => {
                setLoading(true);
                void refresh();
              }}
              size="sm"
            >
              Retry
            </Button>
          }
        />
      </Container>
    );
  }

  const { activeDays, tasks, dsaByDifficulty, weeklyHours, heatmap, insights } = data;

  return (
    <Container className="py-8 md:py-10 space-y-8">
      {/* Header */}
      <PageHeader
        eyebrow="Performance analytics"
        title="Performance & Consistency Insights"
        description="Visual statistics calculated directly from your persistent activity logs, solved problems, and preparation schedule."
        actions={
          <>
            <Button href="/revisions" variant="secondary" size="sm">
              Revisions
            </Button>
            <Button href="/calendar" variant="secondary" size="sm">
              Calendar
            </Button>
          </>
        }
      />

      {/* Top Level KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-card border border-border bg-surface">
          <div className="text-xs text-body">Questions completed</div>
          <div className="text-2xl font-black text-heading tabular-nums mt-1">{data.questionsCompleted}</div>
          <div className="text-[10px] tabular-nums text-body mt-1">
            DSA {dsaByDifficulty.Easy + dsaByDifficulty.Medium + dsaByDifficulty.Hard} (E {dsaByDifficulty.Easy} / M {dsaByDifficulty.Medium} / H {dsaByDifficulty.Hard})
          </div>
        </div>

        <div className="p-5 rounded-card border border-border bg-surface">
          <div className="text-xs text-body">Topics completed</div>
          <div className="text-2xl font-black text-heading tabular-nums mt-1">
            {data.topics.completed} <span className="text-xs font-normal text-body font-sans">of {data.topics.total}</span>
          </div>
          <div className="text-[11px] text-body mt-1">Roadmap topics</div>
        </div>

        <div className="p-5 rounded-card border border-border bg-surface">
          <div className="text-xs text-body">Task completion</div>
          <div className="text-2xl font-black text-heading tabular-nums mt-1">{tasks.overallCompletionRate}%</div>
          <div className="text-[11px] text-body mt-1">
            {tasks.totalCompleted} of {tasks.totalPlanned} tasks
          </div>
        </div>

        <div className="p-5 rounded-card border border-border bg-surface">
          <div className="text-xs text-body">Active days</div>
          <div className="text-2xl font-black text-heading tabular-nums mt-1">{activeDays}</div>
          <div className="text-[11px] text-body mt-1">
            Streak {data.currentStreak} (best {data.longestStreak})
          </div>
        </div>
      </div>

      {activeDays === 0 && data.learningDistribution.length === 0 ? (
        <EmptyState
          title="No activity to chart yet"
          description="Complete a task, solve a question or finish a roadmap topic and your charts will appear here."
          action={
            <Button href="/dashboard" size="sm">
              Go to dashboard
            </Button>
          }
        />
      ) : (
        <AnalyticsCharts
          weekly={data.weeklyActivity}
          monthly={data.monthlyConsistency}
          distribution={data.learningDistribution.map(d => ({ ...d, label: DISTRIBUTION_LABELS[d.key] ?? d.key }))}
        />
      )}

      {/* 90-Day Activity Heatmap */}
      <div className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-accent-hover" />
            <h3 className="text-sm font-bold text-heading">90-Day Activity Heatmap</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] tabular-nums text-body">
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
        <div className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent-hover" />
              <h3 className="text-sm font-bold text-heading">Study Hours by Week</h3>
            </div>
            <span className="text-[10px] tabular-nums text-body">Last 4 Weeks</span>
          </div>

          <div className="flex items-end justify-between gap-4 h-48 pt-6 px-4">
            {weeklyHours.map((w) => {
              const heightPercent = Math.min(100, Math.max(10, (w.hours / 25) * 100));
              return (
                <div key={w.label} className="flex-1 flex flex-col items-center gap-2">
                  <div className="text-[11px] tabular-nums text-body font-bold">{w.hours}h</div>
                  <div className="w-full bg-surface-secondary rounded-t-xl h-32 flex items-end p-1">
                    <div
                      className="w-full bg-accent rounded-t-lg transition-all duration-300"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>
                  <div className="text-xs tabular-nums text-body">{w.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Strongest & Weakest Topics Insight */}
        <div className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-4">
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
                    <div key={t.topic} className="flex items-center justify-between text-body tabular-nums">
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
                    <div key={t.topic} className="flex items-center justify-between text-body tabular-nums">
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
    </Container>
  );
}

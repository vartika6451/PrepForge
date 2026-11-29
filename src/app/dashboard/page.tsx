"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Flame,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  Sparkles,
  TrendingUp,
  Plus,
  BookOpen,
  Code2,
  BrainCircuit,
  ExternalLink,
  ChevronRight,
  RotateCcw
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";
import { toLocalDateString } from "@/lib/dates";

interface DashboardTask {
  id: string;
  title: string;
  description?: string;
  category: string;
  is_completed: boolean;
  estimated_minutes?: number;
  question_difficulty?: string;
  question_url?: string;
  question_platform?: string;
}

interface DashboardData {
  user: { name: string };
  profile: { target_role?: string; daily_study_hours?: number };
  today: {
    displayDate: string;
    tasks: DashboardTask[];
    completedCount: number;
    totalCount: number;
  };
  stats: {
    completionPercentage: number;
    totalTasks: number;
    completedTasks: number;
    currentStreak: number;
    longestStreak: number;
    totalStudyMinutes: number;
    dsa: { solved: number; easy: number; medium: number; hard: number };
  };
  weeklyChartData: { date: string; day: string; tasks: number }[];
  upcomingRevisions: { id: string; title: string; scheduled_date: string; type: string }[];
  daysUntilInterview: number | null;
}

// Resolves to null when the session is no longer valid.
async function loadDashboard(): Promise<DashboardData | null> {
  const res = await fetch("/api/dashboard");
  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error("Failed to load dashboard data");
  }
  return (await res.json()) as DashboardData;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [taskUpdating, setTaskUpdating] = useState<string | null>(null);

  // Quick Add Task Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("dsa");
  const [newPriority, setNewPriority] = useState("medium");
  const [newMinutes, setNewMinutes] = useState(45);
  const [addingTask, setAddingTask] = useState(false);

  // Reloads the dashboard from event handlers (mutations).
  const fetchDashboard = useCallback(async () => {
    try {
      const json = await loadDashboard();
      if (json === null) {
        router.push("/login");
        return;
      }
      setData(json);
    } catch (err) {
      setError((err instanceof Error && err.message) || "An error occurred");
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
    if (!user.onboardingCompleted) {
      router.push("/onboarding");
      return;
    }
    let cancelled = false;
    loadDashboard()
      .then(json => {
        if (cancelled) return;
        if (json === null) {
          router.push("/login");
          return;
        }
        setData(json);
      })
      .catch(err => {
        if (cancelled) return;
        setError((err instanceof Error && err.message) || "An error occurred");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  async function handleToggleTask(taskId: string, currentStatus: boolean) {
    setTaskUpdating(taskId);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !currentStatus })
      });
      if (res.ok) {
        // Optimistic refresh
        fetchDashboard();
      }
    } catch (err) {
      console.error("Toggle task error:", err);
    } finally {
      setTaskUpdating(null);
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAddingTask(true);
    const todayStr = toLocalDateString();

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory,
          priority: newPriority,
          estimatedMinutes: newMinutes,
          dueDate: todayStr
        })
      });
      if (res.ok) {
        setNewTitle("");
        setShowAddModal(false);
        fetchDashboard();
      }
    } catch (err) {
      console.error("Create task error:", err);
    } finally {
      setAddingTask(false);
    }
  }

  if (loading || authLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading dashboard"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6"
      >
        <Skeleton className="h-20" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <StateMessage
          tone="error"
          title="Unable to display dashboard"
          description={error ?? undefined}
          action={
            <button
              type="button"
              onClick={() => void fetchDashboard()}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
            >
              Retry
            </button>
          }
        />
      </div>
    );
  }

  const { today, stats, profile: userProfile, weeklyChartData, upcomingRevisions, daysUntilInterview } = data;
  const studyHours = Math.floor(stats.totalStudyMinutes / 60);
  const studyMins = stats.totalStudyMinutes % 60;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header Banner & Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-2xl border border-border bg-surface shadow-sm relative overflow-hidden">

        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2 text-xs font-mono text-accent-hover">
            <span>{today.displayDate}</span>
            <span>•</span>
            <span className="capitalize">{userProfile.target_role || "Software Engineer"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-heading tracking-tight">
            Welcome back, {data.user.name.split(" ")[0]}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-body">
            {today.completedCount === today.totalCount && today.totalCount > 0
              ? "All today's tasks completed! You're building unbeatable momentum."
              : `You have ${today.totalCount - today.completedCount} task${
                  today.totalCount - today.completedCount !== 1 ? "s" : ""
                } scheduled for today.`}
          </p>
        </div>

        {/* Quick Actions & Countdown */}
        <div className="flex items-center gap-3 relative z-10">
          {daysUntilInterview !== null && (
            <div className="px-3.5 py-2 rounded-xl border border-border bg-surface-secondary text-center">
              <div className="text-[10px] uppercase font-mono tracking-wider text-accent-hover">Interview In</div>
              <div className="text-lg font-black text-heading font-mono">{daysUntilInterview} Days</div>
            </div>
          )}

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* 2. Key Performance Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Streak */}
        <div className="p-5 rounded-2xl border border-border bg-surface shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center text-white shadow-lg flex-shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-body font-medium">Daily Streak</div>
            <div className="text-2xl font-black text-heading font-mono mt-0.5">
              {stats.currentStreak} <span className="text-xs font-normal text-body font-sans">days</span>
            </div>
            <div className="text-[11px] text-status-warning mt-0.5">
              Longest: {stats.longestStreak} days
            </div>
          </div>
        </div>

        {/* Overall Completion */}
        <div className="p-5 rounded-2xl border border-border bg-surface shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-surface-secondary border border-border flex items-center justify-center text-status-success flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-body font-medium">Plan Progress</div>
            <div className="text-2xl font-black text-heading font-mono mt-0.5">
              {stats.completionPercentage}%
            </div>
            <div className="text-[11px] text-body mt-0.5">
              {stats.completedTasks} of {stats.totalTasks} tasks done
            </div>
          </div>
        </div>

        {/* DSA Solved */}
        <div className="p-5 rounded-2xl border border-border bg-surface shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-surface-secondary border border-border flex items-center justify-center text-status-info flex-shrink-0">
            <Code2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-body font-medium">DSA Problems</div>
            <div className="text-2xl font-black text-heading font-mono mt-0.5">
              {stats.dsa.solved} <span className="text-xs font-normal text-body font-sans">solved</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono mt-0.5">
              <span className="text-status-success">E: {stats.dsa.easy}</span>
              <span className="text-status-warning">M: {stats.dsa.medium}</span>
              <span className="text-status-danger">H: {stats.dsa.hard}</span>
            </div>
          </div>
        </div>

        {/* Total Study Time */}
        <div className="p-5 rounded-2xl border border-border bg-surface shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-surface-secondary border border-border flex items-center justify-center text-accent-hover flex-shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-body font-medium">Total Study Time</div>
            <div className="text-2xl font-black text-heading font-mono mt-0.5">
              {studyHours}h {studyMins}m
            </div>
            <div className="text-[11px] text-body mt-0.5">
              Goal: {userProfile.daily_study_hours || 3}h / day
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Grid: Today's Tasks & Study Plan vs Visual Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Today's Tasks */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-accent-hover" />
                <h2 className="text-base font-bold text-heading">Today&apos;s Focus Tasks</h2>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-surface-secondary text-body">
                  {today.completedCount}/{today.totalCount}
                </span>
              </div>
              <Link
                href="/planner"
                className="text-xs font-medium text-accent-hover hover:text-accent-hover flex items-center gap-1"
              >
                <span>Study Planner</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {today.tasks.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-surface-secondary text-body flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-heading">No tasks scheduled for today</h3>
                <p className="text-xs text-body max-w-sm mx-auto">
                  Take a scheduled rest day or generate a personalized study plan for this week.
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition"
                  >
                    Add a Task
                  </button>
                  <Link
                    href="/planner"
                    className="px-3.5 py-1.5 rounded-lg bg-surface-secondary text-heading text-xs font-medium hover:bg-border-subtle transition"
                  >
                    Open Planner
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {today.tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-3.5 rounded-xl border transition flex items-start gap-3 ${
                      task.is_completed
                        ? "bg-surface-secondary border-border opacity-75"
                        : "bg-surface-secondary border-border hover:border-accent"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task.id, task.is_completed)}
                      disabled={taskUpdating === task.id}
                      aria-label={`${task.is_completed ? "Mark incomplete" : "Mark complete"}: ${task.title}`}
                      aria-pressed={task.is_completed}
                      className="mt-0.5 text-body hover:text-accent-hover transition"
                    >
                      {task.is_completed ? (
                        <CheckCircle2 className="w-5 h-5 text-status-success" />
                      ) : (
                        <Circle className="w-5 h-5 text-body" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs font-medium ${
                            task.is_completed
                              ? "line-through text-body"
                              : "text-heading"
                          }`}
                        >
                          {task.title}
                        </span>

                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded uppercase ${
                            task.category === "dsa"
                              ? "bg-surface-secondary text-accent-hover border border-border"
                              : task.category === "development"
                              ? "bg-surface-secondary text-status-info border border-border"
                              : "bg-surface-secondary text-accent-hover border border-border"
                          }`}
                        >
                          {task.category}
                        </span>

                        {task.question_difficulty && (
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                              task.question_difficulty === "Easy"
                                ? "text-status-success bg-surface-secondary"
                                : task.question_difficulty === "Medium"
                                ? "text-status-warning bg-surface-secondary"
                                : "text-status-danger bg-surface-secondary"
                            }`}
                          >
                            {task.question_difficulty}
                          </span>
                        )}
                      </div>

                      {task.description && (
                        <p className="text-[11px] text-body mt-1 line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3 mt-2 text-[11px] text-body">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-body" />
                          <span>{task.estimated_minutes}m</span>
                        </span>

                        {task.question_url && (
                          <a
                            href={task.question_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-accent-hover hover:underline"
                          >
                            <span>Open on {task.question_platform || "LeetCode"}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Continue Learning Pathways */}
          <div className="p-6 rounded-2xl border border-border bg-surface shadow-sm">
            <h2 className="text-base font-bold text-heading mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-status-warning" />
              <span>Continue Learning</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                href="/dsa-patterns"
                className="p-4 rounded-xl border border-border bg-surface-secondary hover:border-accent hover:bg-surface-secondary transition group"
              >
                <div className="w-8 h-8 rounded-lg bg-surface-secondary text-accent-hover flex items-center justify-center mb-2.5 group-hover:scale-105 transition">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-heading">18 DSA Patterns</div>
                <div className="text-[11px] text-body mt-1">Master algorithmic templates</div>
              </Link>

              <Link
                href="/core-cs"
                className="p-4 rounded-xl border border-border bg-surface-secondary hover:border-accent hover:bg-surface-secondary transition group"
              >
                <div className="w-8 h-8 rounded-lg bg-surface-secondary text-status-info flex items-center justify-center mb-2.5 group-hover:scale-105 transition">
                  <BrainCircuit className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-heading">Core CS & SQL</div>
                <div className="text-[11px] text-body mt-1">OS, DBMS, Networks & Queries</div>
              </Link>

              <Link
                href="/interview-questions"
                className="p-4 rounded-xl border border-border bg-surface-secondary hover:border-accent hover:bg-surface-secondary transition group"
              >
                <div className="w-8 h-8 rounded-lg bg-surface-secondary text-accent-hover flex items-center justify-center mb-2.5 group-hover:scale-105 transition">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-heading">Tech Questions</div>
                <div className="text-[11px] text-body mt-1">Output predictions & architecture</div>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Weekly Activity & Upcoming Revisions */}
        <div className="space-y-6">
          {/* Weekly Activity Bar Chart */}
          <div className="p-6 rounded-2xl border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-status-success" />
                <h3 className="text-sm font-bold text-heading">Weekly Activity</h3>
              </div>
              <span className="text-[10px] font-mono text-body">Last 7 Days</span>
            </div>

            <div className="flex items-end justify-between gap-2 h-44 pt-6 px-1">
              {weeklyChartData.map((d) => {
                const heightPercent = Math.min(100, Math.max(12, (d.tasks / 5) * 100));
                return (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="text-[10px] font-mono text-body opacity-0 group-hover:opacity-100 transition">
                      {d.tasks}
                    </div>
                    <div className="w-full bg-surface-secondary rounded-t-lg h-28 flex items-end p-0.5 overflow-hidden">
                      <div
                        className="w-full bg-accent rounded-t transition-all duration-300"
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <div className="text-[10px] font-mono text-body uppercase">{d.day}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming Spaced Revisions */}
          <div className="p-6 rounded-2xl border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-accent-hover" />
                <h3 className="text-sm font-bold text-heading">Upcoming Revisions</h3>
              </div>
              <Link
                href="/revisions"
                className="text-xs text-accent-hover hover:text-accent-hover"
              >
                View all
              </Link>
            </div>

            {upcomingRevisions.length === 0 ? (
              <div className="py-6 text-center text-xs text-body">
                No revisions scheduled yet. Mark questions for revision while solving!
              </div>
            ) : (
              <div className="space-y-2">
                {upcomingRevisions.map((rev) => (
                  <Link
                    key={rev.id}
                    href="/revisions"
                    className="block p-2.5 rounded-lg border border-border bg-surface-secondary hover:border-accent transition"
                  >
                    <div className="text-xs font-medium text-heading truncate">
                      {rev.title}
                    </div>
                    <div className="flex items-center justify-between mt-1 text-[10px] text-body font-mono">
                      <span>Due: {rev.scheduled_date}</span>
                      <span className="text-accent-hover capitalize">{rev.type}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Add Task Modal */}
      {showAddModal && (
        <Modal title="Add Focus Task for Today" onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleCreateTask} className="space-y-3.5">
            <div>
              <label htmlFor="dash-task-1" className="block text-xs font-medium text-body mb-1">Task Title</label>
              <input
                id="dash-task-1"
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Solve 3 Binary Search Mediums"
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="dash-task-2" className="block text-xs font-medium text-body mb-1">Category</label>
                <select
                  id="dash-task-2"
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
                >
                  <option value="dsa">DSA</option>
                  <option value="development">Development</option>
                  <option value="core_cs">Core CS</option>
                  <option value="sql">SQL</option>
                  <option value="system_design">System Design</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div>
                <label htmlFor="dash-task-3" className="block text-xs font-medium text-body mb-1">Priority</label>
                <select
                  id="dash-task-3"
                  value={newPriority}
                  onChange={e => setNewPriority(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="dash-task-4" className="block text-xs font-medium text-body mb-1">
                Estimated Minutes: {newMinutes}m
              </label>
              <input
                id="dash-task-4"
                type="range"
                min={15}
                max={180}
                step={15}
                value={newMinutes}
                onChange={e => setNewMinutes(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-body hover:text-heading"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={addingTask}
                className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
              >
                {addingTask ? "Saving..." : "Add to Today"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

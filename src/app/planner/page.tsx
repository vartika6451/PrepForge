"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  RotateCcw,
  Plus,
  Calendar,
  Clock,
  Trash2,
  CheckCircle2,
  Circle,
  Layers,
  Check
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";
import { toLocalDateString } from "@/lib/dates";

interface PlannerTask {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  priority: string;
  estimated_minutes: number;
  due_date: string;
  is_completed: boolean;
  completed_at?: string | null;
  repeat_days?: number | null;
  related_question_id?: string | null;
  question_difficulty?: string | null;
  question_platform?: string | null;
  question_url?: string | null;
  question_type?: string | null;
}

// Resolves to null when the session is no longer valid.
async function loadTasks(status: string, category: string): Promise<PlannerTask[] | null> {
  const res = await fetch(`/api/tasks?status=${status}&category=${category}`);
  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error("Failed to load tasks");
  }
  const json = await res.json();
  return (json.tasks || []) as PlannerTask[];
}

export default function PlannerPage() {
  const router = useRouter();
  const { user, profile, isLoading: authLoading } = useAuth();

  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [tasksLoaded, setTasksLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Filter
  const [statusFilter, setStatusFilter] = useState("all"); // all, pending, completed
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Plan customization options
  const [customHours] = useState(profile?.daily_study_hours || 3);
  const [customDuration] = useState(30);

  // Add Task modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("dsa");
  const [priority, setPriority] = useState("medium");
  const [minutes, setMinutes] = useState(45);
  const [todayStr] = useState(() => toLocalDateString());
  const [dueDate, setDueDate] = useState(() => toLocalDateString());

  // Reloads tasks from event handlers (mutations, retry).
  const fetchTasks = useCallback(async () => {
    try {
      const tasksResult = await loadTasks(statusFilter, categoryFilter);
      if (tasksResult === null) {
        router.push("/login");
        return;
      }
      setTasks(tasksResult);
      setLoadError(null);
    } catch (err) {
      console.error("Fetch planner tasks error:", err);
      setLoadError("Unable to load your tasks. Please try again.");
    } finally {
      setTasksLoaded(true);
    }
  }, [statusFilter, categoryFilter, router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    let cancelled = false;
    loadTasks(statusFilter, categoryFilter)
      .then(result => {
        if (cancelled) return;
        if (result === null) {
          router.push("/login");
          return;
        }
        setTasks(result);
        setLoadError(null);
      })
      .catch(err => {
        if (cancelled) return;
        console.error("Fetch planner tasks error:", err);
        setLoadError("Unable to load your tasks. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setTasksLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router, statusFilter, categoryFilter]);

  // Regenerate plan (Preserves all historical completed tasks!)
  async function handleRegeneratePlan() {
    if (!confirm("Regenerate study schedule? Completed tasks will remain preserved.")) return;
    setRegenerating(true);
    setMessage(null);

    try {
      const res = await fetch("/api/planner/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dailyStudyHours: customHours,
          planDurationDays: customDuration
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessage(data.message);
      fetchTasks();
    } catch (err) {
      alert((err instanceof Error && err.message) || "Failed to regenerate plan");
    } finally {
      setRegenerating(false);
    }
  }

  // Reschedule missed / overdue tasks to today
  async function handleRescheduleMissed() {
    setRescheduling(true);
    setMessage(null);

    try {
      const res = await fetch("/api/planner/reschedule-missed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessage(data.message);
      fetchTasks();
    } catch (err) {
      alert((err instanceof Error && err.message) || "Failed to reschedule missed tasks");
    } finally {
      setRescheduling(false);
    }
  }

  // Toggle complete
  async function handleToggleTask(taskId: string, currentStatus: boolean) {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !currentStatus })
      });
      if (res.ok) fetchTasks();
    } catch (err) {
      console.error(err);
    }
  }

  // Delete task
  async function handleDeleteTask(taskId: string) {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (res.ok) fetchTasks();
    } catch (err) {
      console.error(err);
    }
  }

  // Create Custom Task
  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category,
          priority,
          estimatedMinutes: minutes,
          dueDate
        })
      });
      if (res.ok) {
        setTitle("");
        setShowAddModal(false);
        fetchTasks();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Task metrics
  const completedCount = tasks.filter(t => t.is_completed).length;
  const overdueCount = tasks.filter(t => !t.is_completed && t.due_date < todayStr).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-2xl border border-border bg-surface shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-accent-hover" />
            <h1 className="text-xl sm:text-2xl font-bold text-heading tracking-tight">
              Personalized Study Planner
            </h1>
          </div>
          <p className="text-xs text-body">
            Intelligently balances daily time blocks across DSA patterns, full-stack technologies, and systems topics.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {overdueCount > 0 && (
            <button
              type="button"
              onClick={handleRescheduleMissed}
              disabled={rescheduling}
              className="px-3.5 py-2 rounded-xl bg-surface-secondary border border-border text-status-warning text-xs font-semibold hover:bg-surface-secondary transition flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reschedule Overdue ({overdueCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleRegeneratePlan}
            disabled={regenerating}
            className="px-3.5 py-2 rounded-xl bg-surface border border-border text-heading text-xs font-semibold hover:border-accent transition flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-status-warning" />
            <span>{regenerating ? "Regenerating..." : "Regenerate Plan"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Task</span>
          </button>
        </div>
      </div>

      {message && (
        <div role="status" className="p-4 rounded-xl bg-surface-secondary border border-border text-xs text-status-success flex items-center gap-2">
          <Check className="w-4 h-4 text-status-success" />
          <span>{message}</span>
        </div>
      )}

      {/* 2. Status & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Status filters */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={statusFilter === "all"}
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              statusFilter === "all" ? "bg-accent text-white" : "bg-surface text-body"
            }`}
          >
            All Tasks ({tasks.length})
          </button>
          <button
            type="button"
            aria-pressed={statusFilter === "pending"}
            onClick={() => setStatusFilter("pending")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              statusFilter === "pending" ? "bg-accent text-white" : "bg-surface text-body"
            }`}
          >
            Pending ({tasks.length - completedCount})
          </button>
          <button
            type="button"
            aria-pressed={statusFilter === "completed"}
            onClick={() => setStatusFilter("completed")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              statusFilter === "completed" ? "bg-accent text-white" : "bg-surface text-body"
            }`}
          >
            Completed ({completedCount})
          </button>
        </div>

        {/* Category filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {["all", "dsa", "development", "core_cs", "sql", "system_design", "custom"].map(cat => (
            <button
              key={cat}
              type="button"
              aria-pressed={categoryFilter === cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono uppercase transition ${
                categoryFilter === cat
                  ? "bg-surface-secondary text-accent-hover border border-border"
                  : "bg-surface text-body hover:text-heading"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Task List Table / Cards */}
      <div className="rounded-2xl border border-border bg-surface shadow-sm p-4 sm:p-6 space-y-3">
        {!tasksLoaded ? (
          <div role="status" aria-busy="true" aria-label="Loading tasks" className="space-y-2">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : loadError ? (
          <StateMessage
            tone="error"
            title="Unable to display tasks"
            description={loadError}
            action={
              <button
                type="button"
                onClick={() => void fetchTasks()}
                className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
              >
                Retry
              </button>
            }
          />
        ) : tasks.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-surface-secondary text-body flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-heading">No tasks match your filter</h3>
            <p className="text-xs text-body max-w-sm mx-auto">
              Click &quot;Regenerate Plan&quot; to populate your study blocks, or add custom interview milestones.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map(task => {
              const isPast = task.due_date < todayStr;
              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border transition flex items-center justify-between gap-4 ${
                    task.is_completed
                      ? "bg-surface-secondary border-border opacity-75"
                      : isPast
                      ? "bg-surface-secondary border-border"
                      : "bg-surface-secondary border-border hover:border-accent"
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task.id, task.is_completed)}
                      aria-label={`${task.is_completed ? "Mark incomplete" : "Mark complete"}: ${task.title}`}
                      aria-pressed={task.is_completed}
                      className="mt-0.5 text-body hover:text-accent-hover"
                    >
                      {task.is_completed ? (
                        <CheckCircle2 className="w-5 h-5 text-status-success" />
                      ) : (
                        <Circle className="w-5 h-5 text-body" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-xs sm:text-sm font-medium ${
                            task.is_completed ? "line-through text-body" : "text-heading"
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

                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded capitalize ${
                            task.priority === "urgent"
                              ? "bg-surface-secondary text-status-danger border border-border"
                              : task.priority === "high"
                              ? "bg-surface-secondary text-status-warning border border-border"
                              : "bg-surface-secondary text-body"
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      {task.description && (
                        <p className="text-xs text-body mt-1 line-clamp-1">
                          {task.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-body flex-shrink-0">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{task.estimated_minutes}m</span>
                    </span>

                    <span
                      className={`flex items-center gap-1 ${
                        isPast && !task.is_completed ? "text-status-danger font-bold" : ""
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{task.due_date}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-1.5 text-body hover:text-status-danger transition"
                      aria-label={`Delete task: ${task.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Custom Task Modal */}
      {showAddModal && (
        <Modal title="Add Custom Task" onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleCreateTask} className="space-y-3.5">
            <div>
              <label htmlFor="plan-task-1" className="block text-xs font-medium text-body mb-1">Task Title</label>
              <input
                id="plan-task-1"
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Implement LRU Cache from scratch"
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="plan-task-2" className="block text-xs font-medium text-body mb-1">Category</label>
                <select
                  id="plan-task-2"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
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
                <label htmlFor="plan-task-3" className="block text-xs font-medium text-body mb-1">Priority</label>
                <select
                  id="plan-task-3"
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="plan-task-4" className="block text-xs font-medium text-body mb-1">Due Date</label>
                <input
                  id="plan-task-4"
                  type="date"
                  required
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label htmlFor="plan-task-5" className="block text-xs font-medium text-body mb-1">
                  Duration: {minutes}m
                </label>
                <input
                  id="plan-task-5"
                  type="number"
                  min={15}
                  max={360}
                  step={15}
                  value={minutes}
                  onChange={e => setMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
                />
              </div>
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
                className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
              >
                Save Task
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

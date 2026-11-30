"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  Filter,
  FileText,
  Save
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";
import { toLocalDateString } from "@/lib/dates";

type ViewMode = "month" | "week" | "day";

interface CalendarTask {
  id: string;
  title: string;
  category: string;
  is_completed: boolean;
  estimated_minutes?: number;
}

interface CalendarDay {
  date: string;
  planned: number;
  completed: number;
  remaining: number;
  status: string;
  completionRate?: number;
  studyMinutes: number;
  dsaSolved?: number;
  tasks: CalendarTask[];
  reflectionNotes?: string;
}

interface CalendarData {
  days?: Record<string, CalendarDay>;
}

// Resolves to null when the session is no longer valid.
async function loadCalendar(
  startDate: string,
  endDate: string,
  category: string
): Promise<CalendarData | null> {
  const params = new URLSearchParams({ startDate, endDate, category });
  const res = await fetch(`/api/calendar/summary?${params.toString()}`);
  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error("Failed to load calendar");
  }
  return (await res.json()) as CalendarData;
}

export default function CalendarPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);

  // Selected Date state
  const [selectedDateStr, setSelectedDateStr] = useState(() => toLocalDateString());
  // Initialised on the client only: the page renders a skeleton until auth has
  // resolved, so server and client markup agree despite timezone differences.
  const [todayStr] = useState(() => toLocalDateString());
  const [loadError, setLoadError] = useState<string | null>(null);

  // Reflection notes for selected date
  const [reflectionNotes, setReflectionNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedAlert, setNotesSavedAlert] = useState(false);

  // Add Task Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("dsa");
  const [newPriority, setNewPriority] = useState("medium");
  const [newMinutes, setNewMinutes] = useState(45);
  const [addingTask, setAddingTask] = useState(false);

  // Calculate start and end date for current view
  const getViewRange = useCallback(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    if (viewMode === "month") {
      // First day of month
      const firstDay = new Date(year, month, 1);
      // Last day of month
      const lastDay = new Date(year, month + 1, 0);

      // Pad to beginning of week (Sunday)
      const startDate = new Date(firstDay);
      startDate.setDate(firstDay.getDate() - firstDay.getDay());

      // Pad to end of week (Saturday)
      const endDate = new Date(lastDay);
      endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()));

      return {
        startDate: toLocalDateString(startDate),
        endDate: toLocalDateString(endDate)
      };
    } else if (viewMode === "week") {
      const start = new Date(currentDate);
      start.setDate(currentDate.getDate() - currentDate.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return {
        startDate: toLocalDateString(start),
        endDate: toLocalDateString(end)
      };
    } else {
      // Day view
      const dStr = toLocalDateString(currentDate);
      return { startDate: dStr, endDate: dStr };
    }
  }, [currentDate, viewMode]);

  // Reloads the calendar from event handlers (mutations, retry).
  const fetchCalendar = useCallback(async () => {
    try {
      const { startDate, endDate } = getViewRange();
      const data = await loadCalendar(startDate, endDate, selectedCategory);
      if (data === null) {
        router.push("/login");
        return;
      }
      setCalendarData(data);
      setLoadError(null);
    } catch (err) {
      console.error("Fetch calendar error:", err);
      setLoadError("Unable to load your calendar. Please try again.");
    }
  }, [getViewRange, selectedCategory, router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    let cancelled = false;
    const { startDate, endDate } = getViewRange();
    loadCalendar(startDate, endDate, selectedCategory)
      .then(data => {
        if (cancelled) return;
        if (data === null) {
          router.push("/login");
          return;
        }
        setCalendarData(data);
        setLoadError(null);
      })
      .catch(err => {
        if (cancelled) return;
        console.error("Fetch calendar error:", err);
        setLoadError("Unable to load your calendar. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router, getViewRange, selectedCategory]);

  // Sync reflection notes when selected date or loaded data changes
  // (adjust state during render instead of in an effect)
  const [notesSource, setNotesSource] = useState({ selectedDateStr, calendarData });
  if (notesSource.selectedDateStr !== selectedDateStr || notesSource.calendarData !== calendarData) {
    setNotesSource({ selectedDateStr, calendarData });
    setReflectionNotes(calendarData?.days?.[selectedDateStr]?.reflectionNotes || "");
  }

  // Navigation handlers
  function handlePrev() {
    setCurrentDate(prev => {
      const next = new Date(prev);
      if (viewMode === "month") next.setMonth(next.getMonth() - 1);
      else if (viewMode === "week") next.setDate(next.getDate() - 7);
      else next.setDate(next.getDate() - 1);
      return next;
    });
  }

  function handleNext() {
    setCurrentDate(prev => {
      const next = new Date(prev);
      if (viewMode === "month") next.setMonth(next.getMonth() + 1);
      else if (viewMode === "week") next.setDate(next.getDate() + 7);
      else next.setDate(next.getDate() + 1);
      return next;
    });
  }

  function handleToday() {
    setCurrentDate(new Date());
    setSelectedDateStr(todayStr);
  }

  // Toggle task complete / incomplete
  async function handleToggleTask(taskId: string, currentCompleted: boolean) {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !currentCompleted })
      });
      if (res.ok) {
        void fetchCalendar();
      }
    } catch (err) {
      console.error("Task toggle error:", err);
    }
  }

  // Delete task
  async function handleDeleteTask(taskId: string) {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (res.ok) {
        void fetchCalendar();
      }
    } catch (err) {
      console.error("Delete task error:", err);
    }
  }

  // Save Daily Reflection
  async function handleSaveReflection() {
    setSavingNotes(true);
    try {
      const res = await fetch("/api/calendar/reflection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDateStr,
          notes: reflectionNotes
        })
      });
      if (res.ok) {
        setNotesSavedAlert(true);
        setTimeout(() => setNotesSavedAlert(false), 2500);
        void fetchCalendar();
      }
    } catch (err) {
      console.error("Save reflection error:", err);
    } finally {
      setSavingNotes(false);
    }
  }

  // Create new task for selected date
  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAddingTask(true);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory,
          priority: newPriority,
          estimatedMinutes: newMinutes,
          dueDate: selectedDateStr
        })
      });
      if (res.ok) {
        setNewTitle("");
        setShowAddModal(false);
        void fetchCalendar();
      }
    } catch (err) {
      console.error("Add task error:", err);
    } finally {
      setAddingTask(false);
    }
  }

  if (authLoading || (calendarData === null && loadError === null)) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading calendar"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6"
      >
        <Skeleton className="h-24" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (calendarData === null && loadError !== null) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <StateMessage
          tone="error"
          title="Unable to display calendar"
          description={loadError}
          action={
            <button
              type="button"
              onClick={() => void fetchCalendar()}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold"
            >
              Retry
            </button>
          }
        />
      </div>
    );
  }

  const selectedDayInfo: CalendarDay = calendarData?.days?.[selectedDateStr] || {
    date: selectedDateStr,
    planned: 0,
    completed: 0,
    remaining: 0,
    studyMinutes: 0,
    tasks: [],
    status: "rest"
  };

  const selectedStudyHours = Math.floor(selectedDayInfo.studyMinutes / 60);
  const selectedStudyMins = selectedDayInfo.studyMinutes % 60;

  // Render day cells for month view
  const daysList: string[] = [];
  if (calendarData?.days) {
    const keys = Object.keys(calendarData.days).sort();
    daysList.push(...keys);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {loadError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-status-danger text-status-danger text-xs"
        >
          <span>{loadError} Showing previously loaded data.</span>
          <button
            type="button"
            onClick={() => void fetchCalendar()}
            className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold"
          >
            Retry
          </button>
        </div>
      )}
      {/* 1. Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border border-border bg-surface shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-accent-hover" />
            <h1 className="text-xl sm:text-2xl font-bold text-heading tracking-tight">
              Preparation Calendar
            </h1>
          </div>
          <p className="text-xs text-body">
            Track daily study consistency, historical milestones, and schedule upcoming problem-solving.
          </p>
        </div>

        {/* View Mode & Month Switcher */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center rounded-xl bg-surface border border-border p-1">
            <button
              type="button"
              aria-pressed={viewMode === "month"}
              onClick={() => setViewMode("month")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === "month" ? "bg-accent text-white shadow-sm" : "text-body hover:text-heading"
              }`}
            >
              Month
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "week"}
              onClick={() => setViewMode("week")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === "week" ? "bg-accent text-white shadow-sm" : "text-body hover:text-heading"
              }`}
            >
              Week
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "day"}
              onClick={() => setViewMode("day")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === "day" ? "bg-accent text-white shadow-sm" : "text-body hover:text-heading"
              }`}
            >
              Day
            </button>
          </div>

          <div className="flex items-center gap-1 bg-surface border border-border rounded-xl p-1">
            <button
              onClick={handlePrev}
              type="button"
              aria-label="Previous period"
              className="p-1.5 rounded-lg text-body hover:text-heading hover:bg-surface-secondary"
            >
              <ChevronLeft aria-hidden="true" className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              type="button"
              className="px-2.5 py-1 text-xs font-semibold text-heading hover:text-heading"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              type="button"
              aria-label="Next period"
              className="p-1.5 rounded-lg text-body hover:text-heading hover:bg-surface-secondary"
            >
              <ChevronRight aria-hidden="true" className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm font-bold text-heading px-3 font-mono">
            {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </div>
        </div>
      </div>

      {/* 2. Category Filter & Status Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Category Filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-body flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {["all", "dsa", "development", "core_cs", "sql", "system_design", "custom"].map(cat => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium uppercase font-mono transition ${
                selectedCategory === cat
                  ? "bg-accent text-white"
                  : "bg-surface border border-border text-body hover:text-heading"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-[11px] text-body font-mono">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-status-success" /> All Done
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-status-warning" /> Partial
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-status-danger" /> Missed
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-border" /> Scheduled
          </span>
        </div>
      </div>

      {/* 3. Main Grid: Calendar Matrix & Date Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Calendar Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden p-4 sm:p-6">
            {/* Day Header row */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-body mb-2 font-mono uppercase">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Dates Matrix */}
            <div className="grid grid-cols-7 gap-2">
              {daysList.map(dStr => {
                const dayData = calendarData?.days?.[dStr];
                const dateObj = new Date(dStr + "T00:00:00");
                const dayNum = dateObj.getDate();
                const isSelected = selectedDateStr === dStr;
                const isToday = dStr === todayStr;

                // Status border and badge colors
                let statusBadge = null;
                if (dayData && dayData.planned > 0) {
                  if (dayData.status === "completed") {
                    statusBadge = (
                      <span className="w-1.5 h-1.5 rounded-full bg-status-success" />
                    );
                  } else if (dayData.status === "partial") {
                    statusBadge = (
                      <span className="w-1.5 h-1.5 rounded-full bg-status-warning" />
                    );
                  } else if (dayData.status === "missed") {
                    statusBadge = (
                      <span className="w-1.5 h-1.5 rounded-full bg-status-danger" />
                    );
                  } else {
                    statusBadge = (
                      <span className="w-1.5 h-1.5 rounded-full bg-border" />
                    );
                  }
                }

                return (
                  <button
                    key={dStr}
                    type="button"
                    onClick={() => setSelectedDateStr(dStr)}
                    aria-pressed={isSelected}
                    aria-label={`${dStr}${
                      dayData && dayData.planned > 0
                        ? `, ${dayData.completed} of ${dayData.planned} tasks done`
                        : ", no tasks"
                    }${dayData ? `, ${dayData.status}` : ""}`}
                    className={`min-h-[75px] sm:min-h-[90px] p-2 rounded-xl border text-left flex flex-col justify-between transition group ${
                      isSelected
                        ? "bg-surface-secondary border-border shadow-md"
                        : isToday
                        ? "bg-surface border-border"
                        : "bg-surface-secondary border-border hover:border-accent hover:bg-surface-secondary"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-xs font-bold font-mono ${
                          isToday
                            ? "w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center -ml-1 -mt-1"
                            : isSelected
                            ? "text-accent-hover font-bold"
                            : "text-body"
                        }`}
                      >
                        {dayNum}
                      </span>
                      {statusBadge}
                    </div>

                    {/* Task Count & Study Time */}
                    {dayData && dayData.planned > 0 ? (
                      <div className="mt-1 space-y-0.5">
                        <div className="text-[10px] font-mono text-body">
                          {dayData.completed}/{dayData.planned} done
                        </div>
                        {dayData.studyMinutes > 0 && (
                          <div className="text-[9px] font-mono text-body flex items-center gap-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            <span>{dayData.studyMinutes}m</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-[10px] text-body font-mono">Rest</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Selected Date Activity Inspector */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-border bg-surface shadow-sm space-y-6">
            {/* Date Header & Summary Badge */}
            <div className="pb-4 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono text-accent-hover uppercase">
                    {selectedDateStr === todayStr ? "TODAY" : "SELECTED DATE"}
                  </div>
                  <h2 className="text-lg font-bold text-heading tracking-tight">
                    {new Date(selectedDateStr + "T00:00:00").toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  aria-label="Add task"
                  className="p-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1 shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Task</span>
                </button>
              </div>

              {/* Progress Summary Cards */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-surface border border-border">
                  <div className="text-[10px] text-body">Progress</div>
                  <div className="text-base font-bold text-heading mt-0.5">
                    {selectedDayInfo.completed}/{selectedDayInfo.planned}
                  </div>
                  <div className="text-[10px] text-status-success">
                    {selectedDayInfo.completionRate || 0}% Complete
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-surface border border-border">
                  <div className="text-[10px] text-body">Study Time</div>
                  <div className="text-base font-bold text-heading mt-0.5">
                    {selectedStudyHours}h {selectedStudyMins}m
                  </div>
                  <div className="text-[10px] text-accent-hover">
                    {selectedDayInfo.dsaSolved || 0} DSA Solved
                  </div>
                </div>
              </div>
            </div>

            {/* Task Checklist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-heading">
                <span>Day Tasks ({selectedDayInfo.tasks?.length || 0})</span>
              </div>

              {selectedDayInfo.tasks?.length === 0 ? (
                <div className="py-6 text-center text-xs text-body">
                  No tasks recorded for this date.
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {selectedDayInfo.tasks.map((task) => (
                    <div
                      key={task.id}
                      className={`p-3 rounded-xl border transition flex items-start justify-between gap-2.5 ${
                        task.is_completed
                          ? "bg-surface-secondary border-border text-body"
                          : "bg-surface border-border text-heading"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task.id, task.is_completed)}
                          aria-label={`${task.is_completed ? "Mark incomplete" : "Mark complete"}: ${task.title}`}
                          aria-pressed={task.is_completed}
                          className="mt-0.5 text-body hover:text-accent-hover transition"
                        >
                          {task.is_completed ? (
                            <CheckCircle2 className="w-4 h-4 text-status-success" />
                          ) : (
                            <Circle className="w-4 h-4 text-body" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <div
                            className={`text-xs font-medium truncate ${
                              task.is_completed ? "line-through text-body" : "text-heading"
                            }`}
                          >
                            {task.title}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-body font-mono">
                            <span className="uppercase">{task.category}</span>
                            <span>•</span>
                            <span>{task.estimated_minutes}m</span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-body hover:text-status-danger p-1"
                        aria-label={`Delete task: ${task.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Daily Reflection & Notes */}
            <div className="pt-4 border-t border-border space-y-2.5">
              <div className="flex items-center justify-between">
                <label htmlFor="cal-reflection" className="text-xs font-semibold text-heading flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-accent-hover" />
                  <span>Daily Reflection & Notes</span>
                </label>
                {notesSavedAlert && (
                  <span className="text-[11px] text-status-success animate-in fade-in">Saved!</span>
                )}
              </div>

              <textarea
                id="cal-reflection"
                rows={3}
                value={reflectionNotes}
                onChange={e => setReflectionNotes(e.target.value)}
                placeholder="What went well today? What concepts or edge cases tripped you up? Notes persist across devices..."
                className="w-full p-3 rounded-xl border border-border bg-surface-secondary text-xs text-heading placeholder:text-body focus:outline-none focus:border-accent resize-none"
              />

              <button
                type="button"
                onClick={handleSaveReflection}
                disabled={savingNotes}
                className="w-full py-2 px-3 rounded-xl bg-surface-secondary hover:bg-border-subtle text-xs font-semibold text-heading transition flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingNotes ? "Saving..." : "Save Reflection"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <Modal title={`Add Task for ${selectedDateStr}`} onClose={() => setShowAddModal(false)}>
          <form onSubmit={handleCreateTask} className="space-y-3.5">
            <div>
              <label htmlFor="cal-task-1" className="block text-xs font-medium text-body mb-1">Task Title</label>
              <input
                id="cal-task-1"
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Master Monotonic Stack Pattern"
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cal-task-2" className="block text-xs font-medium text-body mb-1">Category</label>
                <select
                  id="cal-task-2"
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
                <label htmlFor="cal-task-3" className="block text-xs font-medium text-body mb-1">Priority</label>
                <select
                  id="cal-task-3"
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
              <label htmlFor="cal-task-4" className="block text-xs font-medium text-body mb-1">
                Estimated Minutes: {newMinutes}m
              </label>
              <input
                id="cal-task-4"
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
                {addingTask ? "Saving..." : "Add Task"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

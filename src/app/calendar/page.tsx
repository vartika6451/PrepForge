"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Filter } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { StateMessage } from "@/components/ui/StateMessage";
import { TaskForm } from "@/components/tasks/TaskForm";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { CalendarToolbar } from "@/components/calendar/CalendarToolbar";
import { DayPanel } from "@/components/calendar/DayPanel";
import { PeriodSummary } from "@/components/calendar/PeriodSummary";
import { formatPeriodLabel } from "@/components/calendar/format";
import type { CalendarTask } from "@/components/calendar/types";
import { useCalendarData } from "@/components/calendar/useCalendarData";
import { useAuth } from "@/context/AuthContext";
import { toLocalDateString } from "@/lib/dates";
import { getViewRange, listDates, shiftAnchor, type CalendarView } from "@/lib/calendar-range";
import { TASK_CATEGORIES, TASK_CATEGORY_LABELS } from "@/lib/task-categories";

type TaskModal = { mode: "add" } | { mode: "edit"; task: CalendarTask } | null;

export default function CalendarPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  // Initialised on the client only: the page renders a skeleton until auth has resolved.
  const [anchor, setAnchor] = useState(() => toLocalDateString());
  const [selectedDate, setSelectedDate] = useState(anchor);
  const [view, setView] = useState<CalendarView>("month");
  const [category, setCategory] = useState("all");
  const [modal, setModal] = useState<TaskModal>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const range = useMemo(() => getViewRange(anchor, view), [anchor, view]);
  const dates = useMemo(() => listDates(range.startDate, range.endDate), [range]);

  const goToLogin = useCallback(() => router.push("/login"), [router]);
  const { data, isStale, loadError, reload } = useCalendarData({
    enabled: !authLoading && Boolean(user),
    startDate: range.startDate,
    endDate: range.endDate,
    category,
    onUnauthorized: goToLogin
  });

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [authLoading, user, router]);

  function handleViewChange(next: CalendarView) {
    setView(next);
    setAnchor(selectedDate);
  }

  function handleShift(direction: -1 | 1) {
    const next = shiftAnchor(anchor, view, direction);
    setAnchor(next);
    setSelectedDate(next);
  }

  function handleToday() {
    const today = data?.today ?? toLocalDateString();
    setAnchor(today);
    setSelectedDate(today);
  }

  async function mutate(request: () => Promise<Response>, failure: string) {
    setActionError(null);
    try {
      const res = await request();
      if (!res.ok) {
        setActionError(failure);
        return;
      }
      await reload();
    } catch (err) {
      console.error(failure, err);
      setActionError(failure);
    }
  }

  function handleToggle(task: CalendarTask) {
    const completed = !task.is_completed;
    // Later occurrences of a recurring task are completed per date, the first one on the task itself.
    const request = task.is_occurrence
      ? () =>
          fetch(`/api/tasks/${task.id}/occurrence`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ date: task.due_date, isCompleted: completed })
          })
      : () =>
          fetch(`/api/tasks/${task.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isCompleted: completed })
          });
    void mutate(request, "Could not update the task. Please try again.");
  }

  function handleDelete(task: CalendarTask) {
    void mutate(() => fetch(`/api/tasks/${task.id}`, { method: "DELETE" }), "Could not delete the task. Please try again.");
  }

  async function handleSaveReflection(notes: string): Promise<boolean> {
    try {
      const res = await fetch("/api/calendar/reflection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: selectedDate, notes })
      });
      if (!res.ok) return false;
      await reload();
      return true;
    } catch (err) {
      console.error("Save reflection error:", err);
      return false;
    }
  }

  function closeModalAndReload() {
    setModal(null);
    void reload();
  }

  if (authLoading || (data === null && loadError === null)) {
    return (
      <Container className="py-8 md:py-10">
        <div role="status" aria-busy="true" aria-label="Loading calendar" className="space-y-6">
          <Skeleton className="h-24" />
          <Skeleton className="h-96" />
        </div>
      </Container>
    );
  }

  if (data === null) {
    return (
      <Container size="prose" className="py-20">
        <StateMessage
          tone="error"
          title="Unable to display calendar"
          description={loadError ?? undefined}
          action={
            <Button type="button" onClick={() => void reload()} size="sm">
              Retry
            </Button>
          }
        />
      </Container>
    );
  }

  const today = data.today;
  const periodLabel = formatPeriodLabel(anchor, view, range);
  const selectedDay = data.days[selectedDate];

  return (
    <Container className="space-y-8 py-8 md:py-10">
      {(loadError || actionError) && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-status-danger p-3 text-xs text-status-danger"
        >
          <span>{actionError ?? `${loadError} Showing previously loaded data.`}</span>
          {!actionError && (
            <Button type="button" onClick={() => void reload()} size="sm">
              Retry
            </Button>
          )}
        </div>
      )}

      <PageHeader
        eyebrow="Study calendar"
        title="Preparation Calendar"
        description="Plan study tasks, repeat them weekly, catch up on missed work and review your progress over time."
        actions={
          <>
            <Button href="/planner" variant="secondary" size="sm">
              Planner
            </Button>
            <Button href="/analytics" variant="secondary" size="sm">
              Analytics
            </Button>
          </>
        }
      />

      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <CalendarToolbar
          view={view}
          periodLabel={periodLabel}
          onViewChange={handleViewChange}
          onPrev={() => handleShift(-1)}
          onNext={() => handleShift(1)}
          onToday={handleToday}
        />

        <div role="group" aria-label="Filter by category" className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
          <span className="mr-1 flex shrink-0 items-center gap-1 text-xs text-body">
            <Filter aria-hidden="true" className="h-3.5 w-3.5" /> Filter:
          </span>
          {["all", ...TASK_CATEGORIES].map(cat => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                category === cat
                  ? "bg-accent text-accent-text"
                  : "border border-border bg-surface text-body hover:text-heading"
              }`}
            >
              {cat === "all" ? "All" : TASK_CATEGORY_LABELS[cat as keyof typeof TASK_CATEGORY_LABELS]}
            </button>
          ))}
        </div>
      </div>

      <PeriodSummary summary={data.summary} periodLabel={periodLabel} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <CalendarGrid
            view={view}
            dates={dates}
            days={data.days}
            selectedDate={selectedDate}
            today={today}
            anchorMonth={anchor.slice(0, 7)}
            busy={isStale}
            onSelect={setSelectedDate}
          />
          <div className="flex flex-wrap items-center gap-3 tabular-nums text-[11px] text-body">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-status-success" /> All done
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-status-warning" /> Partial
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-status-danger" /> Missed
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-border" /> Scheduled
            </span>
          </div>
        </div>

        <DayPanel
          key={selectedDate}
          date={selectedDate}
          isToday={selectedDate === today}
          day={selectedDay}
          onAdd={() => setModal({ mode: "add" })}
          onToggle={handleToggle}
          onEdit={task => setModal({ mode: "edit", task })}
          onDelete={handleDelete}
          onSaveReflection={handleSaveReflection}
        />
      </div>

      {modal && (
        <Modal
          title={modal.mode === "add" ? `Add task for ${selectedDate}` : "Edit task"}
          onClose={() => setModal(null)}
        >
          <TaskForm
            idPrefix="cal-task"
            dueDate={selectedDate}
            task={modal.mode === "edit" ? modal.task : undefined}
            extended
            detailed
            placeholder="e.g. Master Monotonic Stack Pattern"
            submitLabel={modal.mode === "add" ? "Add task" : "Save changes"}
            onCreated={closeModalAndReload}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </Container>
  );
}

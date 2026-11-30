"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Modal } from "@/components/ui/Modal";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Skeleton } from "@/components/ui/Skeleton";
import { StateMessage } from "@/components/ui/StateMessage";
import { ActivityPanel } from "@/components/dashboard/ActivityPanel";
import { CountdownBadge } from "@/components/dashboard/CountdownBadge";
import { ContinueLearning, RecentResources, UpcomingTasks } from "@/components/dashboard/LearningPanels";
import { ProgressPanel } from "@/components/dashboard/ProgressPanel";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { TodayTasks } from "@/components/dashboard/TodayTasks";
import type { DashboardData } from "@/components/dashboard/types";
import { useAuth } from "@/context/AuthContext";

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

  if (loading || authLoading) {
    return (
      <Container className="py-8 md:py-10">
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading dashboard"
        className="space-y-6"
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
      </Container>
    );
  }

  if (error || !data) {
    return (
      <Container size="prose" className="py-20">
        <StateMessage
          tone="error"
          title="Unable to display dashboard"
          description={error ?? undefined}
          action={
            <Button
              type="button"
              onClick={() => void fetchDashboard()}
              size="sm"
            >
              Retry
            </Button>
          }
        />
      </Container>
    );
  }

  const { today, stats, profile: userProfile } = data;
  const remaining = today.totalCount - today.completedCount;
  const firstName = data.user.name.split(" ")[0] ?? data.user.name;

  return (
    <Container className="py-8 md:py-10 space-y-8">
      <PageHeader
        eyebrow={`${today.displayDate} · ${userProfile.target_role || "Software Engineer"}`}
        title={`Welcome back, ${firstName}`}
        description={
          today.totalCount === 0
            ? "Nothing is scheduled for today. Add a task or open the planner."
            : remaining === 0
              ? "All of today's tasks are done."
              : `You have ${remaining} task${remaining !== 1 ? "s" : ""} left for today.`
        }
        actions={
          <>
            <CountdownBadge days={data.daysUntilInterview} />
            <Button href="/planner" variant="secondary" size="sm">
              Planner
            </Button>
            <Button href="/calendar" variant="secondary" size="sm">
              Calendar
            </Button>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Task</span>
            </Button>
          </>
        }
      />

      <SummaryCards stats={stats} dailyGoal={data.dailyGoal} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <TodayTasks
            today={today}
            updatingId={taskUpdating}
            onToggle={handleToggleTask}
            onAdd={() => setShowAddModal(true)}
          />
          <ProgressPanel
            stats={stats}
            roadmaps={data.roadmaps}
            interview={data.interview}
            projects={data.projects}
          />
          <ContinueLearning data={data.continueLearning} />
        </div>

        <div className="space-y-6">
          <ActivityPanel week={data.weeklyChartData} today={today.date} revisions={data.upcomingRevisions} />
          <UpcomingTasks tasks={data.upcomingTasks} />
          <RecentResources items={data.recentResources} />
        </div>
      </div>

      {/* Quick Add Task Modal */}
      {showAddModal && (
        <Modal title="Add Focus Task for Today" onClose={() => setShowAddModal(false)}>
          <TaskForm
            idPrefix="dash-task"
            dueDate={today.date}
            placeholder="e.g. Solve 3 Binary Search Mediums"
            submitLabel="Add to Today"
            onCreated={() => {
              setShowAddModal(false);
              void fetchDashboard();
            }}
            onCancel={() => setShowAddModal(false)}
          />
        </Modal>
      )}
    </Container>
  );
}

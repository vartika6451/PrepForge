import Link from "next/link";
import { Calendar, CheckCircle2, ChevronRight, Circle, Clock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import type { DashboardData } from "./types";

interface TodayTasksProps {
  today: DashboardData["today"];
  updatingId: string | null;
  onToggle: (taskId: string, currentStatus: boolean) => void;
  onAdd: () => void;
}

export function TodayTasks({ today, updatingId, onToggle, onAdd }: TodayTasksProps) {
  return (
    <section aria-labelledby="today-heading" className="p-6 rounded-card border border-border bg-surface shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-accent-hover" aria-hidden="true" />
          <h2 id="today-heading" className="text-base font-bold text-heading">Today&apos;s focus tasks</h2>
          <span className="text-xs tabular-nums px-2 py-0.5 rounded-full bg-surface-secondary text-body">
            {today.completedCount}/{today.totalCount}
          </span>
        </div>
        <Link href="/planner" className="text-xs font-medium text-accent-hover hover:underline flex items-center gap-1">
          <span>Study planner</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {today.tasks.length === 0 ? (
        <EmptyState
          className="p-8"
          icon={<CheckCircle2 className="w-6 h-6" />}
          title="No tasks scheduled for today"
          description="Take a rest day or generate a study plan for the week."
          action={
            <div className="flex items-center justify-center gap-2">
              <Button size="sm" onClick={onAdd}>Add a task</Button>
              <Button href="/planner" size="sm" variant="secondary">Open planner</Button>
            </div>
          }
        />
      ) : (
        <ul className="space-y-2.5">
          {today.tasks.map(task => (
            <li
              key={task.id}
              className={`p-3.5 rounded-xl border border-border bg-surface-secondary transition flex items-start gap-3 ${
                task.is_completed ? "opacity-75" : "hover:border-accent"
              }`}
            >
              <button
                type="button"
                onClick={() => onToggle(task.id, task.is_completed)}
                disabled={updatingId === task.id}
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
                  <span className={`text-xs font-medium ${task.is_completed ? "line-through text-body" : "text-heading"}`}>
                    {task.title}
                  </span>
                  <span className="text-[10px] tabular-nums px-1.5 rounded uppercase border border-border text-accent-hover">
                    {task.category.replace("_", " ")}
                  </span>
                  {task.question_difficulty && (
                    <span className="text-[10px] tabular-nums px-1.5 rounded text-body">{task.question_difficulty}</span>
                  )}
                </div>
                {task.description && <p className="text-[11px] text-body mt-1 line-clamp-2">{task.description}</p>}
                <div className="flex items-center gap-3 mt-2 text-[11px] text-body">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    <span>{task.estimated_minutes}m</span>
                  </span>
                  {task.question_url && (
                    <a
                      href={task.question_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-accent-hover hover:underline"
                    >
                      <span>Open on {task.question_platform || "the platform"}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Circle, Pencil, Repeat, Trash2 } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TASK_CATEGORY_LABELS, type TaskCategory } from "@/lib/task-categories";
import { REPEAT_DAY_LABELS, isRepeatDay } from "@/lib/recurrence";
import type { CalendarTask } from "./types";

const PRIORITY_TONE: Record<string, BadgeTone> = {
  urgent: "danger",
  high: "danger",
  medium: "warning",
  low: "neutral"
};

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

interface TaskRowProps {
  task: CalendarTask;
  onToggle: (task: CalendarTask) => void;
  onEdit: (task: CalendarTask) => void;
  onDelete: (task: CalendarTask) => void;
}

/** One task in the day list: complete toggle, details, edit and delete (with confirmation). */
export function TaskRow({ task, onToggle, onEdit, onDelete }: TaskRowProps) {
  const [confirming, setConfirming] = useState(false);
  const categoryLabel = TASK_CATEGORY_LABELS[task.category as TaskCategory] ?? task.category;
  const repeatText = (task.repeat_days ?? [])
    .filter(isRepeatDay)
    .map(day => REPEAT_DAY_LABELS[day])
    .join(", ");

  return (
    <li
      className={`space-y-2 rounded-xl border p-3 ${
        task.is_missed ? "border-status-danger bg-status-danger/5" : "border-border bg-surface"
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <button
            type="button"
            onClick={() => onToggle(task)}
            aria-label={`${task.is_completed ? "Mark pending" : "Mark complete"}: ${task.title}`}
            aria-pressed={task.is_completed}
            className="mt-0.5 text-body transition hover:text-accent-hover"
          >
            {task.is_completed ? (
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-status-success" />
            ) : (
              <Circle aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
          <div className="min-w-0 space-y-1">
            <div className={`text-xs font-medium ${task.is_completed ? "text-body line-through" : "text-heading"}`}>
              {task.title}
            </div>
            {task.description && <p className="whitespace-pre-wrap text-[11px] text-body">{task.description}</p>}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums text-[10px] text-body">
              <span>{categoryLabel}</span>
              <span aria-hidden="true">•</span>
              <Badge tone={PRIORITY_TONE[task.priority] ?? "neutral"}>{capitalise(task.priority)}</Badge>
              {task.estimated_minutes ? (
                <>
                  <span aria-hidden="true">•</span>
                  <span>{task.estimated_minutes}m</span>
                </>
              ) : null}
              {task.is_recurring && (
                <span className="inline-flex items-center gap-1">
                  <Repeat aria-hidden="true" className="h-3 w-3" />
                  <span>{repeatText ? `Every ${repeatText}` : "Repeats"}</span>
                </span>
              )}
            </div>
            {task.is_missed && (
              <Badge tone="danger">
                <AlertTriangle aria-hidden="true" className="h-3 w-3" />
                Missed
              </Badge>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-lg p-1.5 text-body hover:text-heading"
            aria-label={`Edit task: ${task.title}`}
          >
            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-lg p-1.5 text-body hover:text-status-danger"
            aria-label={`Delete task: ${task.title}`}
          >
            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {confirming && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-secondary p-2 text-xs">
          <span className="text-heading">
            {task.is_recurring ? "Delete this task and all its repeats?" : "Delete this task?"}
          </span>
          <span className="flex gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setConfirming(false)}>
              Keep
            </Button>
            <Button type="button" size="sm" variant="danger" onClick={() => onDelete(task)}>
              Delete
            </Button>
          </span>
        </div>
      )}
    </li>
  );
}

"use client";

import { useState } from "react";
import { isRepeatDay, type RepeatDay } from "@/lib/recurrence";

export interface TaskFormValues {
  title: string;
  description: string;
  category: string;
  priority: string;
  minutes: number;
  dueDate: string;
  repeatDays: RepeatDay[];
}

/** A stored task being edited. `dueDate` is the occurrence the user opened. */
export interface EditableTask {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  priority: string;
  estimated_minutes?: number | null;
  due_date: string;
  repeat_days?: string[] | null;
  /** True for a computed later occurrence of a recurring task. Its date cannot be moved. */
  is_occurrence?: boolean;
}

export interface UseTaskFormOptions {
  /** Initial due date (YYYY-MM-DD). */
  initialDueDate: string;
  /** Initial duration in minutes. */
  initialMinutes?: number;
  /** Edit this task with PATCH instead of creating a new one. */
  task?: EditableTask;
  /** Called after the API accepted the new or edited task. */
  onCreated: () => void;
}

/** State and POST/PATCH /api/tasks logic shared by the dashboard, calendar and planner task forms. */
export function useTaskForm({ initialDueDate, initialMinutes = 45, task, onCreated }: UseTaskFormOptions) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [category, setCategory] = useState(task?.category ?? "dsa");
  const [priority, setPriority] = useState(task?.priority ?? "medium");
  const [minutes, setMinutes] = useState(task?.estimated_minutes ?? initialMinutes);
  const [dueDate, setDueDate] = useState(task ? task.due_date.slice(0, 10) : initialDueDate);
  const [repeatDays, setRepeatDays] = useState<RepeatDay[]>(() => (task?.repeat_days ?? []).filter(isRepeatDay));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleRepeatDay(day: RepeatDay) {
    setRepeatDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const shared = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        estimatedMinutes: minutes
      };
      const res = task
        ? await fetch(`/api/tasks/${task.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...shared,
              ...(task.is_occurrence ? {} : { dueDate }),
              repeatDays
            })
          })
        : await fetch("/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...shared,
              dueDate,
              ...(repeatDays.length > 0 ? { repeatDays } : {})
            })
          });
      if (res.ok) {
        if (!task) {
          setTitle("");
          setDescription("");
        }
        onCreated();
      } else {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Could not save the task. Try again.");
      }
    } catch (err) {
      console.error("Save task error:", err);
      setError("Could not save the task. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return {
    values: { title, description, category, priority, minutes, dueDate, repeatDays } satisfies TaskFormValues,
    setTitle,
    setDescription,
    setCategory,
    setPriority,
    setMinutes,
    setDueDate,
    toggleRepeatDay,
    saving,
    error,
    submit
  };
}

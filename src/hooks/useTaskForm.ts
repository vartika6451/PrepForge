"use client";

import { useState } from "react";

export interface TaskFormValues {
  title: string;
  category: string;
  priority: string;
  minutes: number;
  dueDate: string;
}

export interface UseTaskFormOptions {
  /** Initial due date (YYYY-MM-DD). */
  initialDueDate: string;
  /** Initial duration in minutes. */
  initialMinutes?: number;
  /** Called after the API accepted the new task. */
  onCreated: () => void;
}

/** State and POST /api/tasks logic shared by the dashboard, calendar and planner add-task forms. */
export function useTaskForm({ initialDueDate, initialMinutes = 45, onCreated }: UseTaskFormOptions) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("dsa");
  const [priority, setPriority] = useState("medium");
  const [minutes, setMinutes] = useState(initialMinutes);
  const [dueDate, setDueDate] = useState(initialDueDate);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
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
        onCreated();
      }
    } catch (err) {
      console.error("Create task error:", err);
    } finally {
      setSaving(false);
    }
  }

  return {
    values: { title, category, priority, minutes, dueDate } satisfies TaskFormValues,
    setTitle,
    setCategory,
    setPriority,
    setMinutes,
    setDueDate,
    saving,
    submit
  };
}

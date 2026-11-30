"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useTaskForm, type EditableTask } from "@/hooks/useTaskForm";
import { REPEAT_DAYS, REPEAT_DAY_LABELS } from "@/lib/recurrence";
import { TASK_CATEGORIES, TASK_CATEGORY_LABELS } from "@/lib/task-categories";

interface TaskFormProps {
  /** Prefix for generated input ids. */
  idPrefix: string;
  /** Initial due date (YYYY-MM-DD). */
  dueDate: string;
  placeholder: string;
  submitLabel: string;
  onCreated: () => void;
  onCancel: () => void;
  /** Show an editable due date and a numeric duration field (planner). Otherwise a duration slider. */
  detailed?: boolean;
  /** Edit this task instead of creating a new one. */
  task?: EditableTask;
  /** Show a description field and weekday repeat toggles (calendar). */
  extended?: boolean;
}

/** Add-task form body, rendered inside a Modal. */
export function TaskForm({
  idPrefix,
  dueDate,
  placeholder,
  submitLabel,
  onCreated,
  onCancel,
  detailed = false,
  task,
  extended = false
}: TaskFormProps) {
  const form = useTaskForm({ initialDueDate: dueDate, task, onCreated });
  const lockDate = Boolean(task?.is_occurrence);
  const { values } = form;

  return (
    <form onSubmit={form.submit} className="space-y-3.5">
      <Input
        id={`${idPrefix}-1`}
        label="Task Title"
        type="text"
        required
        value={values.title}
        onChange={e => form.setTitle(e.target.value)}
        placeholder={placeholder}
      />

      <div className="grid grid-cols-2 gap-3">
        <Select
          id={`${idPrefix}-2`}
          label="Category"
          value={values.category}
          onChange={e => form.setCategory(e.target.value)}
        >
          {TASK_CATEGORIES.map(category => (
            <option key={category} value={category}>
              {TASK_CATEGORY_LABELS[category]}
            </option>
          ))}
        </Select>

        <Select
          id={`${idPrefix}-3`}
          label="Priority"
          value={values.priority}
          onChange={e => form.setPriority(e.target.value)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </Select>
      </div>

      {detailed ? (
        <div className="grid grid-cols-2 gap-3">
          <Input
            id={`${idPrefix}-4`}
            label="Due Date"
            type="date"
            required
            disabled={lockDate}
            hint={lockDate ? "Edit the first occurrence to move the series." : undefined}
            value={values.dueDate}
            onChange={e => form.setDueDate(e.target.value)}
          />
          <Input
            id={`${idPrefix}-5`}
            label={`Duration: ${values.minutes}m`}
            type="number"
            min={15}
            max={360}
            step={15}
            value={values.minutes}
            onChange={e => form.setMinutes(Number(e.target.value))}
          />
        </div>
      ) : (
        <div>
          <label htmlFor={`${idPrefix}-4`} className="block text-xs font-medium text-body mb-1">
            Estimated Minutes: {values.minutes}m
          </label>
          <input
            id={`${idPrefix}-4`}
            type="range"
            min={15}
            max={180}
            step={15}
            value={values.minutes}
            onChange={e => form.setMinutes(Number(e.target.value))}
            className="w-full accent-accent"
          />
        </div>
      )}

      {extended && (
        <>
          <Textarea
            id={`${idPrefix}-6`}
            label="Description (optional)"
            rows={2}
            maxLength={2000}
            value={values.description}
            onChange={e => form.setDescription(e.target.value)}
          />
          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium text-body">Repeat weekly on (optional)</legend>
            <div className="flex flex-wrap gap-1.5">
              {REPEAT_DAYS.map(day => (
                <button
                  key={day}
                  type="button"
                  aria-pressed={values.repeatDays.includes(day)}
                  onClick={() => form.toggleRepeatDay(day)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    values.repeatDays.includes(day)
                      ? "bg-accent text-accent-text"
                      : "border border-border bg-surface text-body hover:text-heading"
                  }`}
                >
                  {REPEAT_DAY_LABELS[day]}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      )}

      {form.error && (
        <p role="alert" className="text-xs text-status-danger">
          {form.error}
        </p>
      )}

      <div className="pt-2 flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={form.saving}>
          {form.saving ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

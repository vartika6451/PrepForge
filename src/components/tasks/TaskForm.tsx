"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useTaskForm } from "@/hooks/useTaskForm";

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
}

/** Add-task form body, rendered inside a Modal. */
export function TaskForm({
  idPrefix,
  dueDate,
  placeholder,
  submitLabel,
  onCreated,
  onCancel,
  detailed = false
}: TaskFormProps) {
  const form = useTaskForm({ initialDueDate: dueDate, onCreated });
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
          <option value="dsa">DSA</option>
          <option value="development">Development</option>
          <option value="core_cs">Core CS</option>
          <option value="sql">SQL</option>
          <option value="system_design">System Design</option>
          <option value="custom">Custom</option>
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

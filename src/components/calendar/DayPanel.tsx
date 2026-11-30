"use client";

import React, { useState } from "react";
import { FileText, Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import type { CalendarDay, CalendarTask } from "./types";
import { formatLongDate, formatMinutes } from "./format";
import { TaskRow } from "./TaskRow";

interface DayPanelProps {
  date: string;
  isToday: boolean;
  day: CalendarDay | undefined;
  onAdd: () => void;
  onToggle: (task: CalendarTask) => void;
  onEdit: (task: CalendarTask) => void;
  onDelete: (task: CalendarTask) => void;
  /** Saves the reflection and resolves once the calendar has reloaded. Resolves to false on failure. */
  onSaveReflection: (notes: string) => Promise<boolean>;
}

/** Selected-day inspector: progress, task list with actions and the daily reflection. Remount per date. */
export function DayPanel({ date, isToday, day, onAdd, onToggle, onEdit, onDelete, onSaveReflection }: DayPanelProps) {
  // null means the textarea shows the saved reflection. A string is an unsaved edit.
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");

  const tasks = day?.tasks ?? [];
  const notes = draft ?? day?.reflectionNotes ?? "";

  async function save() {
    setSaving(true);
    setStatus("idle");
    const ok = await onSaveReflection(notes);
    setSaving(false);
    setStatus(ok ? "saved" : "error");
    if (ok) setDraft(null);
  }

  return (
    <div className="space-y-6 rounded-card border border-border bg-surface p-6 shadow-sm">
      <div className="space-y-4 border-b border-border pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="tabular-nums text-xs uppercase text-accent-hover">{isToday ? "Today" : "Selected date"}</div>
            <h3 className="text-lg font-bold tracking-tight text-heading">{formatLongDate(date)}</h3>
          </div>
          <Button type="button" size="sm" onClick={onAdd}>
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add task
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2 tabular-nums text-xs">
          <div className="rounded-xl border border-border bg-surface p-2.5">
            <div className="text-[10px] text-body">Progress</div>
            <div className="mt-0.5 text-base font-bold text-heading">
              {day?.completed ?? 0}/{day?.planned ?? 0}
            </div>
            <div className="text-[10px] text-status-success">{day?.completionRate ?? 0}% complete</div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-2.5">
            <div className="text-[10px] text-body">Study time</div>
            <div className="mt-0.5 text-base font-bold text-heading">{formatMinutes(day?.studyMinutes ?? 0)}</div>
            <div className="text-[10px] text-accent-hover">{day?.dsaSolved ?? 0} DSA solved</div>
          </div>
        </div>
      </div>

      <section aria-label="Tasks for this day" className="space-y-3">
        <h4 className="text-xs font-semibold text-heading">
          Tasks ({tasks.length}
          {day && day.missed > 0 ? `, ${day.missed} missed` : ""})
        </h4>
        {tasks.length === 0 ? (
          <p className="py-6 text-center text-xs text-body">No tasks for this date.</p>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-y-auto">
            {tasks.map((task, index) => (
              <TaskRow
                key={`${task.id}-${task.due_date}-${index}`}
                task={task}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </ul>
        )}
      </section>

      <div className="space-y-2.5 border-t border-border pt-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-heading">
          <FileText aria-hidden="true" className="h-3.5 w-3.5 text-accent-hover" />
          <span>Daily reflection</span>
          {status === "saved" && (
            <span role="status" className="ml-auto text-[11px] font-normal text-status-success">
              Saved
            </span>
          )}
        </div>
        <Textarea
          id="cal-reflection"
          label="Reflection notes"
          rows={3}
          value={notes}
          onChange={event => {
            setDraft(event.target.value);
            setStatus("idle");
          }}
          placeholder="What went well? What tripped you up?"
          error={status === "error" ? "Could not save your reflection. Try again." : undefined}
        />
        <Button type="button" variant="secondary" size="sm" className="w-full" disabled={saving} onClick={() => void save()}>
          <Save aria-hidden="true" className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save reflection"}
        </Button>
      </div>
    </div>
  );
}

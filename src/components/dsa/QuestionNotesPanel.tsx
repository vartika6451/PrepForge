"use client";

import React, { useState } from "react";

const MAX_NOTES_LENGTH = 5000;
const REVISION_DAY_OPTIONS = [1, 3, 7, 14, 30];

interface QuestionNotesPanelProps {
  questionId: string;
  title: string;
  /** Current status from the server. Re-sent so a notes-only save never changes it. */
  status: string;
  initialNotes: string;
  hasRevisionScheduled: boolean;
  onNotesSaved: (notes: string) => void;
  onRevisionScheduled: (dateIso: string) => void;
}

/** Date (YYYY-MM-DD) the server stores for a revision `days` from today. */
export function revisionDateFromToday(days: number, now: Date = new Date()): string {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export function QuestionNotesPanel({
  questionId,
  title,
  status,
  initialNotes,
  hasRevisionScheduled,
  onNotesSaved,
  onRevisionScheduled
}: QuestionNotesPanelProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [days, setDays] = useState(3);
  const [busy, setBusy] = useState<"notes" | "revision" | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function post(body: Record<string, unknown>): Promise<boolean> {
    try {
      const res = await fetch(`/api/questions/${questionId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, ...body })
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function saveNotes() {
    setBusy("notes");
    setMessage(null);
    const ok = await post({ personalNotes: notes });
    setBusy(null);
    if (ok) {
      onNotesSaved(notes);
      setMessage({ kind: "success", text: "Notes saved." });
    } else {
      setMessage({ kind: "error", text: "Could not save notes. Please try again." });
    }
  }

  async function scheduleRevision() {
    setBusy("revision");
    setMessage(null);
    const ok = await post({ scheduleRevision: true, revisionDays: days });
    setBusy(null);
    if (ok) {
      onRevisionScheduled(revisionDateFromToday(days));
      setMessage({ kind: "success", text: `Revision scheduled in ${days} ${days === 1 ? "day" : "days"}.` });
    } else {
      setMessage({ kind: "error", text: "Could not schedule revision. Please try again." });
    }
  }

  const notesId = `notes-${questionId}`;
  const daysId = `revision-days-${questionId}`;

  return (
    <div className="mt-3 pt-3 border-t border-border space-y-3 text-xs">
      <div className="space-y-1.5">
        <label htmlFor={notesId} className="tabular-nums font-medium text-heading">
          Personal notes
        </label>
        <textarea
          id={notesId}
          value={notes}
          maxLength={MAX_NOTES_LENGTH}
          onChange={e => setNotes(e.target.value)}
          rows={4}
          placeholder="Your approach, mistakes, and what to remember next time..."
          className="w-full px-3 py-2 rounded-lg bg-surface-secondary border border-border text-xs text-heading placeholder:text-body focus:outline-none focus:border-accent"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-body tabular-nums">
            {notes.length}/{MAX_NOTES_LENGTH}
          </span>
          <button
            type="button"
            onClick={saveNotes}
            disabled={busy !== null || notes === initialNotes}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-accent hover:bg-accent-hover border border-accent transition disabled:opacity-60"
          >
            {busy === "notes" ? "Saving..." : "Save notes"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {hasRevisionScheduled ? (
          <span className="text-body">A revision is already scheduled for this problem.</span>
        ) : (
          <>
            <label htmlFor={daysId} className="tabular-nums font-medium text-heading">
              Revise in
            </label>
            <select
              id={daysId}
              value={days}
              onChange={e => setDays(Number(e.target.value))}
              className="px-2 py-1.5 rounded-lg bg-surface-secondary border border-border text-xs text-heading"
            >
              {REVISION_DAY_OPTIONS.map(d => (
                <option key={d} value={d}>
                  {d} {d === 1 ? "day" : "days"}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={scheduleRevision}
              disabled={busy !== null}
              aria-label={`Schedule revision: ${title}`}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-heading bg-surface-secondary hover:bg-border-subtle border border-border transition disabled:opacity-60"
            >
              {busy === "revision" ? "Scheduling..." : "Schedule revision"}
            </button>
          </>
        )}
      </div>

      <p
        role={message?.kind === "error" ? "alert" : "status"}
        className={message?.kind === "error" ? "text-status-danger" : "text-status-success"}
      >
        {message?.text ?? ""}
      </p>
    </div>
  );
}

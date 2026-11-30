"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CalendarView } from "@/lib/calendar-range";

const VIEWS: { value: CalendarView; label: string }[] = [
  { value: "month", label: "Month" },
  { value: "week", label: "Week" }
];

interface CalendarToolbarProps {
  view: CalendarView;
  periodLabel: string;
  onViewChange: (view: CalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

/** Month/week toggle, previous/next/today navigation and the period heading. */
export function CalendarToolbar({ view, periodLabel, onViewChange, onPrev, onNext, onToday }: CalendarToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Calendar view" className="flex items-center rounded-xl border border-border bg-surface p-1">
        {VIEWS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => onViewChange(value)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              view === value ? "bg-accent text-accent-text shadow-sm" : "text-body hover:text-heading"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 rounded-xl border border-border bg-surface p-1">
        <button
          type="button"
          onClick={onPrev}
          aria-label={`Previous ${view}`}
          className="rounded-lg p-1.5 text-body hover:bg-surface-secondary hover:text-heading"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        <button type="button" onClick={onToday} className="px-2.5 py-1 text-xs font-semibold text-heading">
          Today
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label={`Next ${view}`}
          className="rounded-lg p-1.5 text-body hover:bg-surface-secondary hover:text-heading"
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <h2 aria-live="polite" className="px-3 tabular-nums text-sm font-bold text-heading">
        {periodLabel}
      </h2>
    </div>
  );
}

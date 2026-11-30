"use client";

import React from "react";
import { Clock, Repeat } from "lucide-react";
import type { CalendarView } from "@/lib/calendar-range";
import type { CalendarDay } from "./types";
import { getDayNumber } from "./format";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_TITLES_IN_WEEK_CELL = 4;

const STATUS_DOT: Record<string, string> = {
  completed: "bg-status-success",
  partial: "bg-status-warning",
  missed: "bg-status-danger"
};

interface CalendarGridProps {
  view: CalendarView;
  dates: string[];
  days: Record<string, CalendarDay | undefined>;
  selectedDate: string;
  today: string;
  /** Month shown in month view. Days of other months are dimmed. */
  anchorMonth: string;
  busy: boolean;
  onSelect: (date: string) => void;
}

/** Seven-column date matrix. Month cells show counts, week cells list the day's tasks. */
export function CalendarGrid({ view, dates, days, selectedDate, today, anchorMonth, busy, onSelect }: CalendarGridProps) {
  const weekView = view === "week";
  return (
    <div
      aria-busy={busy}
      className={`overflow-hidden rounded-card border border-border bg-surface p-4 shadow-sm transition-opacity sm:p-6 ${
        busy ? "opacity-60" : ""
      }`}
    >
      <div className="mb-2 grid grid-cols-7 gap-1.5 text-center tabular-nums text-xs font-bold uppercase text-body sm:gap-2">
        {WEEKDAYS.map(day => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {dates.map(date => {
          const day = days[date];
          const isSelected = selectedDate === date;
          const isToday = date === today;
          const inMonth = weekView || date.startsWith(anchorMonth);
          const planned = day?.planned ?? 0;
          const missed = day?.missed ?? 0;
          const dot = missed > 0 ? "bg-status-danger" : (STATUS_DOT[day?.status ?? ""] ?? "bg-border");

          return (
            <button
              key={date}
              type="button"
              onClick={() => onSelect(date)}
              aria-pressed={isSelected}
              aria-label={`${date}${
                planned > 0 ? `, ${day?.completed ?? 0} of ${planned} tasks done${missed > 0 ? `, ${missed} missed` : ""}` : ", no tasks"
              }`}
              className={`flex flex-col justify-between rounded-xl border p-1.5 text-left transition sm:p-2 ${
                weekView ? "min-h-[180px]" : "min-h-[72px] sm:min-h-[90px]"
              } ${inMonth ? "" : "opacity-50"} ${
                isSelected
                  ? "border-accent bg-surface-secondary shadow-card"
                  : "border-border bg-surface-secondary hover:border-accent"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`tabular-nums text-xs font-bold ${
                    isToday
                      ? "-ml-1 -mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-text"
                      : "text-body"
                  }`}
                >
                  {getDayNumber(date)}
                </span>
                {planned > 0 && <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
              </div>

              {planned > 0 ? (
                <div className="mt-1 space-y-1">
                  {weekView && (
                    <ul className="space-y-0.5">
                      {day?.tasks.slice(0, MAX_TITLES_IN_WEEK_CELL).map((task, index) => (
                        <li
                          key={`${task.id}-${index}`}
                          className={`flex items-center gap-1 truncate text-[10px] leading-tight ${
                            task.is_completed
                              ? "text-body line-through"
                              : task.is_missed
                                ? "font-semibold text-status-danger"
                                : "text-heading"
                          }`}
                        >
                          {task.is_recurring && <Repeat aria-hidden="true" className="h-2.5 w-2.5 shrink-0" />}
                          <span className="truncate">{task.title}</span>
                        </li>
                      ))}
                      {planned > MAX_TITLES_IN_WEEK_CELL && (
                        <li className="text-[10px] text-body">+{planned - MAX_TITLES_IN_WEEK_CELL} more</li>
                      )}
                    </ul>
                  )}
                  <div className="tabular-nums text-[10px] text-body">
                    {day?.completed}/{planned} done
                  </div>
                  {missed > 0 && <div className="tabular-nums text-[10px] font-semibold text-status-danger">{missed} missed</div>}
                  {!weekView && (day?.studyMinutes ?? 0) > 0 && (
                    <div className="flex items-center gap-0.5 tabular-nums text-[9px] text-body">
                      <Clock aria-hidden="true" className="h-2.5 w-2.5" />
                      <span>{day?.studyMinutes}m</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="tabular-nums text-[10px] text-body">Rest</div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

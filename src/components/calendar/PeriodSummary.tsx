import React from "react";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { TASK_CATEGORY_LABELS, type TaskCategory } from "@/lib/task-categories";
import type { CalendarSummary } from "./types";
import { formatMinutes } from "./format";

interface PeriodSummaryProps {
  summary: CalendarSummary;
  periodLabel: string;
}

/** Progress totals for the visible period: completion, missed tasks, study time and a per-category breakdown. */
export function PeriodSummary({ summary, periodLabel }: PeriodSummaryProps) {
  const categories = Object.entries(summary.byCategory).sort((a, b) => b[1].planned - a[1].planned);

  return (
    <Card padding="md" className="space-y-4" aria-label={`Progress for ${periodLabel}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-heading">Progress for {periodLabel}</h3>
        {summary.totalMissed > 0 && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-danger">
            <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />
            {summary.totalMissed} missed
          </span>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3 tabular-nums text-xs sm:grid-cols-4">
        <div>
          <dt className="text-body">Completed</dt>
          <dd className="text-base font-bold text-heading">
            {summary.totalCompleted}/{summary.totalPlanned}
          </dd>
        </div>
        <div>
          <dt className="text-body">Completion</dt>
          <dd className="text-base font-bold text-heading">{summary.overallCompletionRate}%</dd>
        </div>
        <div>
          <dt className="text-body">Study time</dt>
          <dd className="text-base font-bold text-heading">{formatMinutes(summary.totalStudyMinutes)}</dd>
        </div>
        <div>
          <dt className="text-body">DSA solved</dt>
          <dd className="text-base font-bold text-heading">{summary.totalDsaSolved}</dd>
        </div>
      </dl>

      {categories.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Tasks by category">
          {categories.map(([category, counts]) => (
            <li key={category} className="rounded-lg border border-border bg-surface-secondary px-2.5 py-1 text-[11px] text-heading">
              {TASK_CATEGORY_LABELS[category as TaskCategory] ?? category}: {counts.completed}/{counts.planned}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

import Link from "next/link";
import { CalendarCheck, RotateCcw } from "lucide-react";
import type { DashboardData } from "./types";

interface ActivityPanelProps {
  week: DashboardData["weeklyChartData"];
  today: string;
  revisions: DashboardData["upcomingRevisions"];
}

/** Last seven days as a calendar strip (active days filled) plus upcoming revisions. */
export function ActivityPanel({ week, today, revisions }: ActivityPanelProps) {
  const activeCount = week.filter(d => d.active).length;
  return (
    <>
      <section aria-labelledby="weekly-heading" className="p-6 rounded-card border border-border bg-surface shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-status-success" aria-hidden="true" />
            <h2 id="weekly-heading" className="text-sm font-bold text-heading">Weekly activity</h2>
          </div>
          <span className="text-[10px] tabular-nums text-body">{activeCount} of 7 days active</span>
        </div>
        <ul className="grid grid-cols-7 gap-1.5">
          {week.map(d => (
            <li
              key={d.date}
              className={`flex flex-col items-center gap-1 rounded-lg border py-2 ${
                d.active ? "bg-accent text-accent-text border-accent" : "bg-surface-secondary text-body border-border"
              } ${d.date === today ? "ring-2 ring-accent-hover ring-offset-1" : ""}`}
              title={`${d.date}: ${d.tasks} tasks, ${d.dsa} DSA solved, ${d.studyMinutes}m studied`}
            >
              <span className="text-[10px] tabular-nums uppercase">{d.day}</span>
              <span className="text-sm font-bold tabular-nums">{Number(d.date.slice(8))}</span>
              <span className="sr-only">
                {d.active ? "Active" : "No activity"}
                {d.date === today ? ", today" : ""}
              </span>
            </li>
          ))}
        </ul>
        {activeCount === 0 && (
          <p className="text-xs text-body mt-3">No activity in the last 7 days. Complete a task to start your streak.</p>
        )}
      </section>

      <section aria-labelledby="revisions-heading" className="p-6 rounded-card border border-border bg-surface shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-accent-hover" aria-hidden="true" />
            <h2 id="revisions-heading" className="text-sm font-bold text-heading">Upcoming revisions</h2>
          </div>
          <Link href="/revisions" className="text-xs text-accent-hover hover:underline">View all</Link>
        </div>
        {revisions.length === 0 ? (
          <p className="py-4 text-center text-xs text-body">No revisions scheduled yet. Mark questions for revision while solving.</p>
        ) : (
          <ul className="space-y-2">
            {revisions.map(rev => (
              <li key={rev.id}>
                <Link href="/revisions" className="block p-2.5 rounded-lg border border-border bg-surface-secondary hover:border-accent transition">
                  <div className="text-xs font-medium text-heading truncate">{rev.title}</div>
                  <div className="flex items-center justify-between mt-1 text-[10px] text-body tabular-nums">
                    <span>Due: {rev.scheduled_date}</span>
                    <span className="text-accent-hover capitalize">{rev.type}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

import Link from "next/link";
import { Clock, History, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import type { DashboardData } from "./types";
import { ProgressBar } from "./ProgressBar";

const PANEL = "p-6 rounded-card border border-border bg-surface shadow-sm";

export function ContinueLearning({ data }: { data: DashboardData["continueLearning"] }) {
  const { nextTopic, activeProjects } = data;
  const empty = !nextTopic && activeProjects.length === 0;
  return (
    <section aria-labelledby="continue-heading" className={PANEL}>
      <h2 id="continue-heading" className="text-base font-bold text-heading mb-4 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-status-warning" aria-hidden="true" />
        <span>Continue learning</span>
      </h2>
      {empty ? (
        <EmptyState
          className="p-6"
          title="Nothing to continue yet"
          description="Complete a roadmap topic or start a project and it will show up here."
          action={<Button href="/roadmaps" size="sm">Browse roadmaps</Button>}
        />
      ) : (
        <ul className="space-y-3">
          {nextTopic && (
            <li>
              <Link
                href={`/roadmaps/${nextTopic.roadmapSlug}`}
                className="block p-4 rounded-xl border border-border bg-surface-secondary hover:border-accent transition"
              >
                <div className="text-[10px] tabular-nums uppercase text-body">Next topic in {nextTopic.roadmapTitle}</div>
                <div className="text-sm font-bold text-heading mt-1">{nextTopic.topicTitle}</div>
              </Link>
            </li>
          )}
          {activeProjects.map(p => (
            <li key={p.slug}>
              <Link
                href={`/projects/${p.slug}`}
                className="block p-4 rounded-xl border border-border bg-surface-secondary hover:border-accent transition space-y-2"
              >
                <div className="text-[10px] tabular-nums uppercase text-body">Project in progress</div>
                <div className="text-sm font-bold text-heading">{p.title}</div>
                <ProgressBar percent={p.percent} label={`${p.title} milestone progress`} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function RecentResources({ items }: { items: DashboardData["recentResources"] }) {
  return (
    <section aria-labelledby="recent-heading" className={PANEL}>
      <h2 id="recent-heading" className="text-sm font-bold text-heading mb-3 flex items-center gap-2">
        <History className="w-4 h-4 text-accent-hover" aria-hidden="true" />
        <span>Recently accessed</span>
      </h2>
      {items.length === 0 ? (
        <p className="py-4 text-center text-xs text-body">
          Bookmark a resource, add a note or work on a question and it will appear here.
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map(item => (
            <li key={item.key}>
              <Link href={item.href} className="block p-2.5 rounded-lg border border-border bg-surface-secondary hover:border-accent transition">
                <div className="text-xs font-medium text-heading truncate">{item.title}</div>
                <div className="text-[10px] text-body truncate">{item.subtitle}</div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function UpcomingTasks({ tasks }: { tasks: DashboardData["upcomingTasks"] }) {
  return (
    <section aria-labelledby="upcoming-heading" className={PANEL}>
      <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
        <h2 id="upcoming-heading" className="text-sm font-bold text-heading flex items-center gap-2">
          <Clock className="w-4 h-4 text-accent-hover" aria-hidden="true" />
          <span>Upcoming tasks</span>
        </h2>
        <Link href="/calendar" className="text-xs text-accent-hover hover:underline">Calendar</Link>
      </div>
      {tasks.length === 0 ? (
        <p className="py-4 text-center text-xs text-body">No tasks scheduled after today.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map(task => (
            <li key={task.id} className="p-2.5 rounded-lg border border-border bg-surface-secondary">
              <div className="text-xs font-medium text-heading truncate">{task.title}</div>
              <div className="flex items-center justify-between mt-1 text-[10px] text-body tabular-nums">
                <span>{task.due_date}</span>
                <span className="uppercase">{task.category.replace("_", " ")}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

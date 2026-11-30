import Link from "next/link";
import { BookOpen, Code2, FolderKanban, Map as MapIcon } from "lucide-react";
import type { DashboardData } from "./types";
import { ProgressBar } from "./ProgressBar";

interface ProgressPanelProps {
  stats: DashboardData["stats"];
  roadmaps: DashboardData["roadmaps"];
  interview: DashboardData["interview"];
  projects: DashboardData["projects"];
}

function Row({
  icon,
  title,
  href,
  detail,
  percent
}: {
  icon: React.ReactNode;
  title: string;
  href: string;
  detail: string;
  percent: number;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <Link href={href} className="flex items-center gap-2 font-semibold text-heading hover:text-accent-hover">
          <span className="text-accent-hover" aria-hidden="true">{icon}</span>
          <span>{title}</span>
        </Link>
        <span className="text-xs tabular-nums text-body">{detail}</span>
      </div>
      <ProgressBar percent={percent} label={`${title} progress`} />
    </div>
  );
}

/** DSA, roadmap, interview and project progress, each with its own empty state. */
export function ProgressPanel({ stats, roadmaps, interview, projects }: ProgressPanelProps) {
  const dsaPercent = stats.dsa.total > 0 ? Math.round((stats.dsa.solved / stats.dsa.total) * 100) : 0;
  const startedRoadmaps = roadmaps.roadmaps.filter(r => r.completed > 0);

  return (
    <section aria-labelledby="progress-heading" className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-5">
      <h2 id="progress-heading" className="text-base font-bold text-heading">Your progress</h2>

      <Row
        icon={<Code2 className="w-4 h-4" />}
        title="DSA practice"
        href="/dsa-patterns"
        detail={`${stats.dsa.solved} of ${stats.dsa.total} solved`}
        percent={dsaPercent}
      />

      <Row
        icon={<BookOpen className="w-4 h-4" />}
        title="Interview questions revised"
        href="/interview-questions"
        detail={`${interview.revised} of ${interview.total}`}
        percent={interview.percent}
      />

      <div className="space-y-3">
        <Row
          icon={<MapIcon className="w-4 h-4" />}
          title="Skill roadmaps"
          href="/roadmaps"
          detail={`${roadmaps.topicsCompleted} of ${roadmaps.topicsTotal} topics`}
          percent={roadmaps.topicsTotal > 0 ? Math.round((roadmaps.topicsCompleted / roadmaps.topicsTotal) * 100) : 0}
        />
        {startedRoadmaps.length === 0 ? (
          <p className="text-xs text-body pl-6">No roadmap topics completed yet. Pick a roadmap and tick off your first topic.</p>
        ) : (
          <ul className="space-y-2 pl-6">
            {startedRoadmaps.map(r => (
              <li key={r.roadmapId} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <Link href={`/roadmaps/${r.slug}`} className="text-body hover:text-accent-hover">{r.title}</Link>
                  <span className="tabular-nums text-body">{r.percent}%</span>
                </div>
                <ProgressBar percent={r.percent} label={`${r.title} roadmap progress`} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-3">
        <Row
          icon={<FolderKanban className="w-4 h-4" />}
          title="Projects completed"
          href="/projects"
          detail={`${projects.completed} of ${projects.total}`}
          percent={projects.total > 0 ? Math.round((projects.completed / projects.total) * 100) : 0}
        />
        {projects.active.length === 0 ? (
          <p className="pl-6 text-xs text-body">
            No project in progress.{" "}
            <Link href="/projects" className="font-medium text-accent-hover hover:underline">
              Start one in the Project Lab
            </Link>
            .
          </p>
        ) : (
          <ul className="space-y-2 pl-6">
            {projects.active.map(p => (
              <li key={p.slug} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <Link href={`/projects/${p.slug}`} className="text-body hover:text-accent-hover">{p.title}</Link>
                  <span className="tabular-nums text-body">{p.percent}%</span>
                </div>
                <ProgressBar percent={p.percent} label={`${p.title} milestone progress`} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

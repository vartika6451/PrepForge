"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getRoadmapProgressPercent, type DevRoadmap } from "@/data/dev-roadmaps";
import { ProgressBar } from "./ProgressBar";
import { useRoadmapProgress } from "./useRoadmapProgress";

interface DevRoadmapGridProps {
  roadmaps: readonly DevRoadmap[];
}

/** Card grid for the skill roadmaps. Loads progress once and shows a bar on each card. */
export function DevRoadmapGrid({ roadmaps }: DevRoadmapGridProps) {
  const { status, progress } = useRoadmapProgress();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {roadmaps.map(rm => {
        const completed = progress[rm.id] ?? [];
        const done = rm.topics.filter(t => completed.includes(t.id)).length;
        const percent = getRoadmapProgressPercent(rm, completed);
        return (
          <Link
            key={rm.id}
            href={`/roadmaps/${rm.slug}`}
            className="group block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Card interactive padding="lg" className="flex h-full flex-col justify-between gap-6">
              <div className="space-y-3">
                <Badge tone="accent">{rm.topics.length} topics</Badge>
                <h3 className="text-xl font-bold text-heading transition-colors group-hover:text-accent-hover">
                  {rm.title}
                </h3>
                <p className="text-sm leading-relaxed text-body">{rm.summary}</p>
              </div>
              <div className="space-y-3">
                {status === "ready" && (
                  <div className="space-y-1.5">
                    <ProgressBar value={percent} label={`${rm.title} progress`} />
                    <p className="tabular-nums text-xs text-body">
                      {done} of {rm.topics.length} topics done
                    </p>
                  </div>
                )}
                {status === "guest" && <p className="text-xs text-body">Sign in to track your progress.</p>}
                <div className="flex items-center justify-between border-t border-border pt-4 text-xs font-semibold text-accent-hover">
                  <span>Open roadmap</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </div>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

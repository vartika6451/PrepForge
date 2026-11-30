import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { getRoadmaps } from "@/lib/data";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DevRoadmapGrid } from "@/components/roadmaps/DevRoadmapGrid";
import { getDevRoadmaps } from "@/data/dev-roadmaps";

export const metadata: Metadata = {
  title: "Structured Developer Career Roadmaps",
  description:
    "End-to-end curriculum tracks connecting DSA problem-solving patterns, full-stack technologies, interview preparation, and portfolio projects.",
  openGraph: {
    title: "Developer Roadmaps | PrepForge",
    description: "Step-by-step learning tracks that connect DSA patterns, technologies, interviews and projects.",
    type: "website",
  },
};

export default function RoadmapsPage() {
  const roadmaps = getRoadmaps();
  const devRoadmaps = getDevRoadmaps();
  const totalStages = roadmaps.reduce((sum, rm) => sum + rm.stages.length, 0);

  return (
    <Container className="space-y-8 py-10 md:py-14">
      <PageHeader
        eyebrow="Curated preparation journeys"
        title="Developer Roadmaps"
        description="Step-by-step tracks that connect DSA patterns, technologies, interview questions and portfolio projects."
        actions={
          <Button href="/developer" variant="secondary" size="sm">
            Browse technologies
          </Button>
        }
      />

      <ul className="flex flex-wrap gap-2" aria-label="Roadmap summary">
        <li>
          <Badge tone="accent">{roadmaps.length + devRoadmaps.length} roadmaps</Badge>
        </li>
        <li>
          <Badge>{totalStages} stages in total</Badge>
        </li>
      </ul>

      <section className="space-y-4" aria-labelledby="skill-roadmaps">
        <h2 id="skill-roadmaps" className="text-xl font-bold text-heading">
          Skill roadmaps
        </h2>
        <p className="text-sm text-body">
          Beginner, intermediate and advanced topics with official documentation links. Sign in to tick off topics.
        </p>
        <DevRoadmapGrid roadmaps={devRoadmaps} />
      </section>

      <h2 className="pt-4 text-xl font-bold text-heading">Career tracks</h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {roadmaps.map((rm) => (
          <Link
            key={rm.id}
            href={`/roadmaps/${rm.slug}`}
            className="group block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Card interactive padding="lg" className="flex h-full flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="accent">{rm.targetRole}</Badge>
                  <span className="flex items-center gap-1.5 tabular-nums text-xs text-body">
                    <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                    {rm.estimatedDuration}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-heading transition-colors group-hover:text-accent-hover">
                  {rm.title}
                </h3>

                <p className="text-sm leading-relaxed text-body">{rm.summary}</p>

                <div className="space-y-2 pt-2">
                  <p className="tabular-nums text-xs font-semibold uppercase tracking-wider text-body">
                    Curriculum stages ({rm.stages.length})
                  </p>
                  <ul className="space-y-1.5">
                    {rm.stages.map((st) => (
                      <li key={st.stage} className="flex items-center gap-2 text-xs text-body">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-border bg-surface-secondary tabular-nums text-[10px] font-bold text-accent-hover">
                          {st.stage}
                        </span>
                        <span className="truncate">{st.title}</span>
                        <span className="ml-auto shrink-0 tabular-nums text-[10px] text-body/80">({st.duration})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4 text-xs font-semibold text-accent-hover">
                <span>View full roadmap</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </Container>
  );
}

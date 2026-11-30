import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  ArrowLeft,
  Clock,
  CheckCircle2,
  Terminal,
  Layers,
  Compass
} from "lucide-react";
import {
  getRoadmaps,
  getRoadmapBySlug,
  getTechnologyBySlug,
  getPatternBySlug,
  getProjectBySlug
} from "@/lib/data";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DevRoadmapView } from "@/components/roadmaps/DevRoadmapView";
import { getDevRoadmapBySlug, getDevRoadmaps } from "@/data/dev-roadmaps";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const roadmaps = getRoadmaps();
  return [...roadmaps, ...getDevRoadmaps()].map((r) => ({ slug: r.slug }));
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const devRoadmap = getDevRoadmapBySlug(slug);
  if (devRoadmap) {
    return {
      title: `${devRoadmap.title} Roadmap`,
      description: devRoadmap.summary,
      openGraph: {
        title: `${devRoadmap.title} Roadmap | PrepForge`,
        description: devRoadmap.summary,
        type: "article",
      },
    };
  }
  const roadmap = getRoadmapBySlug(slug);

  if (!roadmap) {
    return {
      title: "Roadmap Not Found | PrepForge",
    };
  }

  return {
    title: `${roadmap.title}: Career Learning Track`,
    description: roadmap.summary,
    openGraph: {
      title: `${roadmap.title} | PrepForge`,
      description: roadmap.summary,
      type: "article",
    },
  };
}

export default async function RoadmapDetailPage(props: PageProps) {
  const { slug } = await props.params;
  const devRoadmap = getDevRoadmapBySlug(slug);
  if (devRoadmap) {
    return <DevRoadmapView roadmap={devRoadmap} />;
  }
  const roadmap = getRoadmapBySlug(slug);

  if (!roadmap) {
    notFound();
  }

  return (
    <Container className="space-y-10 py-10 md:py-14">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs tabular-nums text-body" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-heading transition">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-body/80" />
        <Link href="/roadmaps" className="hover:text-heading transition">
          Roadmaps
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-body/80" />
        <span className="text-accent-hover font-semibold truncate max-w-xs">{roadmap.title}</span>
      </nav>

      {/* Header Banner */}
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Badge tone="accent">{roadmap.targetRole}</Badge>
          <span className="text-xs tabular-nums text-body flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-body/80" />
            Estimated: {roadmap.estimatedDuration}
          </span>
        </div>

        <div>
          <h1 className="text-title font-bold text-heading sm:text-display">
            {roadmap.title}
          </h1>
          <p className="text-base text-body mt-3 leading-relaxed max-w-3xl">
            {roadmap.summary}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
          <Badge>{roadmap.stages.length} stages</Badge>
          <Badge>{roadmap.estimatedDuration}</Badge>
        </div>
      </Card>

      {/* Timeline Stages */}
      <div className="space-y-8">
        <h2 className="text-xl font-bold text-heading flex items-center gap-2">
          <Layers className="w-5 h-5 text-accent-hover" />
          <span>Stage-by-Stage Curriculum Plan</span>
        </h2>

        <div className="space-y-6">
          {roadmap.stages.map((stage) => (
            <Card key={stage.stage} padding="lg" className="space-y-6">
              {/* Stage header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-surface-secondary border border-border text-accent-hover flex items-center justify-center tabular-nums font-bold text-sm">
                    {stage.stage}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-heading">{stage.title}</h3>
                    <p className="text-xs text-body mt-0.5">{stage.description}</p>
                  </div>
                </div>
                <span className="text-xs tabular-nums text-accent-hover font-medium px-2.5 py-1 rounded-md bg-surface-secondary border border-border shrink-0">
                  {stage.duration}
                </span>
              </div>

              {/* Focus items */}
              <div className="space-y-2.5">
                <span className="text-xs tabular-nums text-body uppercase tracking-wider font-semibold">
                  Core Competency Milestones:
                </span>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-body">
                  {stage.focusItems.map((item, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2 p-2 rounded-lg bg-surface-secondary/60 border border-border">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent-hover mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Linked Platform Assets (Technologies, Patterns, Projects) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border text-xs">
                {/* Target Technologies */}
                {stage.targetTechnologies && stage.targetTechnologies.length > 0 && (
                  <div className="space-y-2">
                    <span className="tabular-nums text-body font-semibold flex items-center gap-1">
                      <Terminal className="w-3.5 h-3.5 text-accent-hover" />
                      Technologies:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {stage.targetTechnologies.map((slug) => {
                        const tech = getTechnologyBySlug(slug);
                        return (
                          <Link
                            key={slug}
                            href={`/developer/${slug}`}
                            className="rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 tabular-nums text-[11px] text-heading transition-colors hover:border-accent hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            {tech?.name || slug}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Target Patterns */}
                {stage.targetPatterns && stage.targetPatterns.length > 0 && (
                  <div className="space-y-2">
                    <span className="tabular-nums text-body font-semibold flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-accent-hover" />
                      DSA Patterns:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {stage.targetPatterns.map((slug) => {
                        const pat = getPatternBySlug(slug);
                        return (
                          <Link
                            key={slug}
                            href={`/dsa-patterns/${slug}`}
                            className="rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 tabular-nums text-[11px] text-heading transition-colors hover:border-accent hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            {pat?.name || slug}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Target Projects */}
                {stage.targetProjects && stage.targetProjects.length > 0 && (
                  <div className="space-y-2">
                    <span className="tabular-nums text-body font-semibold flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-accent-hover" />
                      Portfolio Projects:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {stage.targetProjects.map((slug) => {
                        const proj = getProjectBySlug(slug);
                        return (
                          <Link
                            key={slug}
                            href={`/projects/${slug}`}
                            className="rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 tabular-nums text-[11px] text-heading transition-colors hover:border-accent hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          >
                            {proj?.title || slug}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Back to Roadmaps */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
        <Button href="/roadmaps" variant="ghost" size="sm">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to all roadmaps
        </Button>
        <Button href="/dsa-patterns" variant="secondary" size="sm">
          Practice DSA patterns
        </Button>
      </div>
    </Container>
  );
}

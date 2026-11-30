import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, ChevronRight, ClipboardList, Compass, MessagesSquare } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getProjectBySlug } from "@/lib/data";
import { DEV_ROADMAP_LEVEL_LABELS, type DevRoadmap } from "@/data/dev-roadmaps";
import { DevRoadmapTracker } from "./DevRoadmapTracker";

interface DevRoadmapViewProps {
  roadmap: DevRoadmap;
}

/** Detail page body for a skill roadmap. Server component; the tracker inside is a client component. */
export function DevRoadmapView({ roadmap }: DevRoadmapViewProps) {
  const projects = roadmap.projectSlugs.flatMap(slug => {
    const project = getProjectBySlug(slug);
    return project ? [project] : [];
  });

  return (
    <Container className="space-y-10 py-10 md:py-14">
      <nav className="flex items-center gap-2 tabular-nums text-xs text-body" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-heading">
          Home
        </Link>
        <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
        <Link href="/roadmaps" className="transition hover:text-heading">
          Roadmaps
        </Link>
        <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
        <span className="max-w-xs truncate font-semibold text-accent-hover">{roadmap.title}</span>
      </nav>

      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge tone="accent">{roadmap.topics.length} topics</Badge>
          <Badge>3 levels</Badge>
        </div>
        <h1 className="text-title font-bold text-heading sm:text-display">{roadmap.title}</h1>
        <p className="max-w-3xl text-base leading-relaxed text-body">{roadmap.summary}</p>
        <a
          href={roadmap.docsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-accent-hover underline"
        >
          <BookOpen aria-hidden="true" className="h-4 w-4" />
          Official docs: {roadmap.docsTitle}
        </a>
      </Card>

      <DevRoadmapTracker roadmap={roadmap} />

      <section className="space-y-4" aria-labelledby="dr-assignments">
        <h2 id="dr-assignments" className="flex items-center gap-2 text-xl font-bold text-heading">
          <ClipboardList aria-hidden="true" className="h-5 w-5 text-accent-hover" />
          Practical assignments
        </h2>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {roadmap.assignments.map(a => (
            <li key={a.id}>
              <Card padding="md" className="h-full space-y-2">
                <Badge>{DEV_ROADMAP_LEVEL_LABELS[a.level]}</Badge>
                <h3 className="font-semibold text-heading">{a.title}</h3>
                <p className="text-sm text-body">{a.description}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4" aria-labelledby="dr-questions">
        <h2 id="dr-questions" className="flex items-center gap-2 text-xl font-bold text-heading">
          <MessagesSquare aria-hidden="true" className="h-5 w-5 text-accent-hover" />
          Interview questions
        </h2>
        <ul className="space-y-3">
          {roadmap.interviewQuestions.map(q => (
            <li key={q.id}>
              <Card padding="md" className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Badge>{DEV_ROADMAP_LEVEL_LABELS[q.level]}</Badge>
                  <p className="font-semibold text-heading">{q.question}</p>
                </div>
                <details>
                  <summary className="cursor-pointer text-sm font-medium text-accent-hover">Show hint</summary>
                  <p className="pt-1 text-sm text-body">{q.hint}</p>
                </details>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      {projects.length > 0 && (
        <section className="space-y-4" aria-labelledby="dr-projects">
          <h2 id="dr-projects" className="flex items-center gap-2 text-xl font-bold text-heading">
            <Compass aria-hidden="true" className="h-5 w-5 text-accent-hover" />
            Project ideas
          </h2>
          <ul className="flex flex-wrap gap-2">
            {projects.map(p => (
              <li key={p.slug}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="inline-block rounded-full border border-border bg-surface-secondary px-3 py-1 text-sm text-heading transition-colors hover:border-accent hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="border-t border-border pt-6">
        <Button href="/roadmaps" variant="ghost" size="sm">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to all roadmaps
        </Button>
      </div>
    </Container>
  );
}

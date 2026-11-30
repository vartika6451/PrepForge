import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Layers,
  Sparkles,
  ExternalLink,
  Target,
  Rocket,
  BookmarkCheck,
  BookOpen
} from "lucide-react";
import { getProjects, getProjectBySlug, getTechnologyBySlug } from "@/lib/data";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found | PrepForge",
    };
  }

  return {
    title: `${project.title}: Project Lab Blueprint`,
    description: project.description,
    openGraph: {
      title: `${project.title} | PrepForge`,
      description: project.description,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage(props: PageProps) {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <Container className="space-y-10 py-10 md:py-14">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-mono text-body" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-heading transition">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-body/80" />
        <Link href="/projects" className="hover:text-heading transition">
          Project Lab
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-body/80" />
        <span className="text-accent-hover font-semibold truncate max-w-xs">{project.title}</span>
      </nav>

      {/* Project Banner Header */}
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Badge tone="accent">{project.category}</Badge>
            <span className="text-body/80">•</span>
            <span className="text-xs font-mono text-body">
              {project.milestones.length} Phased Milestones
            </span>
          </div>
          <DifficultyBadge difficulty={project.difficulty} />
        </div>

        <div>
          <h1 className="text-title font-bold text-heading sm:text-display">
            {project.title}
          </h1>
          <p className="text-base text-body mt-3 leading-relaxed max-w-3xl">
            {project.description}
          </p>
        </div>

        {/* Recommended Tech Stack Pills */}
        <div className="space-y-2 pt-2 border-t border-border">
          <span className="text-[11px] font-mono text-body uppercase tracking-wider font-semibold">
            Recommended Tech Stack:
          </span>
          <div className="flex flex-wrap gap-2">
            {project.technologySlugs.map((t) => {
              const tech = getTechnologyBySlug(t);
              return (
                <Link
                  key={t}
                  href={`/developer/${t}`}
                  className="px-3 py-1 rounded-lg text-xs font-mono font-medium bg-surface-secondary hover:bg-nav text-heading border border-border transition flex items-center gap-1.5"
                >
                  <span>{tech?.name || t}</span>
                  <ExternalLink className="w-3 h-3 text-accent-hover" />
                </Link>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Problem Solved Card */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-accent-hover">
          <Target className="w-4 h-4" />
          <span>The Real-World Problem Solved</span>
        </div>
        <p className="text-sm text-body leading-relaxed">
          {project.problemSolved}
        </p>
      </Card>

      {/* Core Features */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-heading">
          <BookmarkCheck className="w-5 h-5 text-accent-hover" />
          <span>Core Features Checklist</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {project.coreFeatures.map((feat, idx) => (
            <Card key={idx} padding="none" className="flex items-start gap-3 p-4">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent-hover" />
              <p className="text-sm leading-relaxed text-body">{feat}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Implementation Milestones */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-base font-bold text-heading">
          <Layers className="w-5 h-5 text-accent-hover" />
          <span>Suggested Implementation Milestones</span>
        </div>
        <div className="space-y-4">
          {project.milestones.map((milestone, idx) => (
            <Card key={idx} className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge className="font-mono uppercase">{milestone.phase}</Badge>
                <span className="text-xs font-mono text-body">Step {idx + 1} of {project.milestones.length}</span>
              </div>
              <h3 className="text-base font-bold text-heading">{milestone.title}</h3>
              <ul className="space-y-2 text-xs text-body">
                {milestone.tasks.map((task, tIdx) => (
                  <li key={tIdx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      {/* Skills Learned & Stretch Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Skills Learned */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-accent-hover">
            <Sparkles className="w-4 h-4" />
            <span>Key Skills Demonstrated</span>
          </div>
          <ul className="space-y-2 text-xs text-body">
            {project.skillsLearned.map((skill, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-hover mt-0.5 shrink-0" />
                <span>{skill}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Stretch Goals */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-accent-hover">
            <Rocket className="w-4 h-4" />
            <span>Optional Stretch Goals</span>
          </div>
          <ul className="space-y-2 text-xs text-body">
            {project.stretchGoals.map((goal, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Reference Links & Documentation */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center gap-2 text-base font-bold text-heading">
          <BookOpen className="w-5 h-5 text-accent-hover" />
          <span>Relevant Official Documentation &amp; Reference Material</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {project.referenceLinks.map((link, idx) => (
            <a
              key={idx}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-xl border border-border bg-surface hover:bg-surface-secondary transition flex items-center justify-between text-xs text-heading group shadow-sm"
            >
              <span className="font-medium group-hover:text-accent-hover transition">{link.title}</span>
              <ExternalLink className="w-3.5 h-3.5 text-body group-hover:text-accent-hover transition shrink-0 ml-2" />
            </a>
          ))}
        </div>
      </section>

      {/* Back to Project Lab */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
        <Button href="/projects" variant="ghost" size="sm">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to all projects
        </Button>
        <Button href="/roadmaps" variant="secondary" size="sm">
          Browse roadmaps
        </Button>
      </div>
    </Container>
  );
}

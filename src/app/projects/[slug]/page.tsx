import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Trophy,
  ClipboardCheck,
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
import { ProjectTracker } from "@/components/projects/ProjectTracker";
import { BookmarkProvider } from "@/components/bookmarks/BookmarkProvider";
import { BookmarkButton } from "@/components/bookmarks/BookmarkButton";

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
      <nav className="flex items-center gap-2 text-xs tabular-nums text-body" aria-label="Breadcrumb">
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
            <Badge tone="accent">{project.labCategory}</Badge>
            <span className="text-body/80">•</span>
            <span className="text-xs tabular-nums text-body">
              {project.milestones.length} Phased Milestones
            </span>
          </div>
          <div className="flex items-center gap-2">
            <BookmarkProvider types={["project"]}>
              <BookmarkButton itemType="project" itemId={project.id} label={project.title} showText />
            </BookmarkProvider>
            <DifficultyBadge difficulty={project.difficulty} />
          </div>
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
          <span className="text-[11px] tabular-nums text-body uppercase tracking-wider font-semibold">
            Recommended Tech Stack:
          </span>
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((name) => {
              const slugForName = project.technologySlugs.find(
                (t) => getTechnologyBySlug(t)?.name.toLowerCase().includes(name.toLowerCase())
              );
              const pillClass =
                "px-3 py-1 rounded-lg text-xs tabular-nums font-medium bg-surface-secondary text-heading border border-border flex items-center gap-1.5";
              return slugForName ? (
                <Link key={name} href={`/developer/${slugForName}`} className={`${pillClass} hover:bg-nav transition`}>
                  <span>{name}</span>
                  <ExternalLink aria-hidden="true" className="w-3 h-3 text-accent-hover" />
                </Link>
              ) : (
                <span key={name} className={pillClass}>
                  {name}
                </span>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Problem Solved Card */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-accent-hover">
          <Target className="w-4 h-4" />
          <span>Problem Statement</span>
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

      {/* Milestones, progress and notes (client component) */}
      <ProjectTracker project={project} />

      {/* Expected outcome */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-accent-hover">
          <Trophy aria-hidden="true" className="h-4 w-4" />
          <h2>Expected Outcome</h2>
        </div>
        <p className="text-sm text-body leading-relaxed">{project.expectedOutcome}</p>
      </Card>

      {/* Skills Learned & Stretch Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Skills Learned */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-accent-hover">
            <Sparkles className="w-4 h-4" />
            <span>Learning Objectives</span>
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
            <span>Optional Advanced Features</span>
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

      {/* Deployment checklist */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-accent-hover">
          <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
          <h2>Deployment Checklist</h2>
        </div>
        <ul className="space-y-2 text-xs text-body">
          {project.deploymentChecklist.map(item => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-hover" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Reference Links & Documentation */}
      {project.referenceLinks.length > 0 && (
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
      )}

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

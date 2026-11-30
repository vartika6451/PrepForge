import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Binary,
  CalendarCheck,
  FolderKanban,
  MessagesSquare,
  Route
} from "lucide-react";
import {
  getInterviewQuestions,
  getPatterns,
  getProjects,
  getQuestions,
  getRoadmaps
} from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

interface FeatureCard {
  title: string;
  description: string;
  href: string;
  cta: string;
  icon: React.ReactNode;
}

export default function HomePage() {
  const patternCount = getPatterns().length;
  const problemCount = getQuestions().length;
  const roadmapCount = getRoadmaps().length;
  const interviewCount = getInterviewQuestions().length;
  const projectCount = getProjects().length;

  const stats: ReadonlyArray<{ value: number; label: string }> = [
    { value: patternCount, label: "DSA patterns" },
    { value: problemCount, label: "Practice problems" },
    { value: roadmapCount, label: "Roadmaps" },
    { value: interviewCount, label: "Interview questions" },
    { value: projectCount, label: "Project ideas" }
  ];

  const features: readonly FeatureCard[] = [
    {
      title: "DSA Patterns",
      description: `Learn ${patternCount} reusable patterns with curated problems and revision notes.`,
      href: "/dsa-patterns",
      cta: "Browse patterns",
      icon: <Binary className="h-5 w-5" aria-hidden="true" />
    },
    {
      title: "Developer Roadmaps",
      description: "Follow step-by-step learning paths for the roles you are targeting.",
      href: "/roadmaps",
      cta: "View roadmaps",
      icon: <Route className="h-5 w-5" aria-hidden="true" />
    },
    {
      title: "Interview Preparation",
      description: "Practise real technical questions with clear, concise answers.",
      href: "/interview-questions",
      cta: "Start practising",
      icon: <MessagesSquare className="h-5 w-5" aria-hidden="true" />
    },
    {
      title: "Project Lab",
      description: "Build portfolio projects from specs that show real engineering skill.",
      href: "/projects",
      cta: "Pick a project",
      icon: <FolderKanban className="h-5 w-5" aria-hidden="true" />
    },
    {
      title: "Preparation Calendar",
      description: "Schedule your study sessions and track progress toward your interview date.",
      href: "/calendar",
      cta: "Open calendar",
      icon: <CalendarCheck className="h-5 w-5" aria-hidden="true" />
    }
  ];

  return (
    <div className="pb-20">
      <section className="border-b border-border bg-surface-secondary/50">
        <Container className="py-16 sm:py-20 lg:py-24">
          <div className="max-w-3xl space-y-6">
            <p className="tabular-nums text-sm font-semibold uppercase tracking-widest text-accent-hover">
              PREPFORGE
            </p>
            <h1 className="text-4xl font-bold text-heading sm:text-display">
              BUILD SKILLS. CRACK INTERVIEWS.
            </h1>
            <p className="max-w-2xl text-lead text-body">
              One place to learn DSA patterns, follow developer roadmaps, practise interview questions and
              ship projects that prove what you know.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button href="/dsa-patterns" size="lg">
                <span>Start with DSA Patterns</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/roadmaps" variant="secondary" size="lg">
                Explore Roadmaps
              </Button>
            </div>
            <p className="pt-2 tabular-nums text-xs font-semibold uppercase tracking-widest text-heading">
              LEARN · PRACTICE · BUILD
            </p>
          </div>
        </Container>
      </section>

      <Container className="space-y-16 pt-12 sm:pt-16">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map(stat => (
            <Card key={stat.label} padding="md">
              <dd className="text-3xl font-bold text-heading">{stat.value}</dd>
              <dt className="mt-1 text-sm text-body">{stat.label}</dt>
            </Card>
          ))}
        </dl>

        <Section
          title="Everything you need to prepare"
          description="Five focused areas. Pick one and start."
        >
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map(feature => (
              <li key={feature.href}>
                <Card interactive padding="lg" className="flex h-full flex-col gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-control border border-accent/40 bg-accent/10 text-accent-hover">
                    {feature.icon}
                  </span>
                  <div className="flex-1 space-y-1.5">
                    <h3 className="text-lg font-semibold text-heading">{feature.title}</h3>
                    <p className="text-sm text-body">{feature.description}</p>
                  </div>
                  <Link
                    href={feature.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-hover hover:text-heading"
                  >
                    <span>{feature.cta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        </Section>

        <Card padding="lg" className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-heading">Ready to start?</h2>
            <p className="text-sm text-body">Create a free account to save progress and plan your preparation.</p>
          </div>
          <Button href="/signup">Create free account</Button>
        </Card>
      </Container>
    </div>
  );
}

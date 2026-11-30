import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllWebDevQuestions, getFeaturedQuestion, getWebDevTopicsWithCounts } from "@/lib/data/web-dev";
import { WebDevHubClient } from "@/components/web-dev/WebDevHubClient";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Web Development Interview Preparation Hub | PrepForge",
  description:
    "Practice real frontend, backend, and full-stack technical interview questions. Explain core concepts, debug tricky bugs, and build practical components.",
  openGraph: {
    title: "Web Development Interview Preparation Hub | PrepForge",
    description: "Practice frontend, backend and full-stack interview questions: explain, debug and build.",
    type: "website",
  },
};

const NEXT_STEPS = [
  { href: "/roadmaps", title: "Roadmaps", text: "Follow a staged learning track." },
  { href: "/interview-questions", title: "Interview questions", text: "Read detailed answers by technology." },
  { href: "/developer/revision", title: "Revision queue", text: "Review what is due for spaced practice." },
  { href: "/developer/progress", title: "Progress", text: "See attempts, streaks and weak topics." },
] as const;

function WebDevHubSkeleton() {
  return (
    <div className="min-h-screen bg-canvas text-heading">
      <Container className="space-y-8 py-8 md:py-10 animate-pulse">
        <div className="h-16 bg-surface-secondary rounded-xl" />
        <div className="h-24 bg-surface rounded-card border border-border" />
        <div className="h-44 bg-surface rounded-card border border-border" />
        <div className="h-12 bg-surface rounded-xl border border-border" />
        <div className="h-64 bg-surface rounded-xl border border-border" />
      </Container>
    </div>
  );
}

export default function DeveloperPage() {
  const questions = getAllWebDevQuestions();
  const topicsWithCounts = getWebDevTopicsWithCounts();
  const featuredByMode = {
    all: getFeaturedQuestion("all"),
    explain: getFeaturedQuestion("explain"),
    debug: getFeaturedQuestion("debug"),
    build: getFeaturedQuestion("build"),
  };

  return (
    <div className="min-h-screen bg-canvas text-heading">
      <Suspense fallback={<WebDevHubSkeleton />}>
        <WebDevHubClient
          initialQuestions={questions}
          topicsWithCounts={topicsWithCounts}
          featuredByMode={featuredByMode}
        />
      </Suspense>

      <Container className="pb-12 md:pb-16">
        <Section title="Keep going" description="Related places to continue your preparation.">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {NEXT_STEPS.map((step) => (
              <li key={step.href}>
                <Link
                  href={step.href}
                  className="group block h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Card interactive className="flex h-full flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-heading group-hover:text-accent-hover">{step.title}</h3>
                      <p className="text-sm text-body">{step.text}</p>
                    </div>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 text-accent-hover" />
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </Container>
    </div>
  );
}

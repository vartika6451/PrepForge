import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ChevronRight
} from "lucide-react";
import { getPatterns, getPatternBySlug, getQuestionsForPattern } from "@/lib/data";
import { resolvePatternSlug } from "@/data/patterns";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PatternQuestionsList } from "@/components/dsa/PatternQuestionsList";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const patterns = getPatterns();
  return patterns.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const pattern = getPatternBySlug(slug);

  if (!pattern) {
    return {
      title: "Pattern Not Found | PrepForge",
    };
  }

  return {
    title: `${pattern.name}: DSA Pattern Deep Dive`,
    description: pattern.description,
    openGraph: {
      title: `${pattern.name}: DSA Pattern Deep Dive | PrepForge`,
      description: pattern.description,
      type: "article",
    },
  };
}

export default async function PatternDetailPage(props: PageProps) {
  const { slug } = await props.params;
  const pattern = getPatternBySlug(slug);

  if (!pattern) {
    // Legacy slugs (e.g. arrays-and-hashing) redirect to their new home.
    const target = resolvePatternSlug(slug);
    if (target && target !== slug) {
      permanentRedirect(`/dsa-patterns/${target}`);
    }
    notFound();
  }

  const questions = getQuestionsForPattern(slug);

  const bullets = (items: string[]) => (
    <ul className="space-y-2.5 text-sm leading-relaxed text-body">
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <Container className="space-y-10 py-10 md:py-14">
      <nav className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-body" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-heading transition-colors">
          Home
        </Link>
        <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-border" />
        <Link href="/dsa-patterns" className="hover:text-heading transition-colors">
          DSA Patterns
        </Link>
        <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-border" />
        <span aria-current="page" className="font-semibold text-accent-hover">
          {pattern.name}
        </span>
      </nav>

      <Card padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Pattern #{String(pattern.sortOrder).padStart(2, "0")}</Badge>
            <Badge tone="accent">{pattern.category}</Badge>
          </div>
          <DifficultyBadge difficulty={pattern.difficultyLevel} />
        </div>

        <div className="space-y-3">
          <h1 className="text-title font-bold text-heading sm:text-display">{pattern.name}</h1>
          <p className="max-w-4xl text-base leading-relaxed text-body">{pattern.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
          <Badge>{questions.length} curated problems</Badge>
          {pattern.tags.map((tag) => (
            <Badge key={tag} className="tabular-nums">
              #{tag}
            </Badge>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-heading">
            <Sparkles aria-hidden="true" className="h-4 w-4 text-accent-hover" />
            <span>How to Recognize This Pattern</span>
          </h2>
          <p className="text-sm text-body">Watch for these cues and phrasings in interview statements:</p>
          {bullets(pattern.recognitionHints)}
        </Card>

        <Card className="space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-heading">
            <Lightbulb aria-hidden="true" className="h-4 w-4 text-accent-hover" />
            <span>Standard Approaches &amp; Templates</span>
          </h2>
          <p className="text-sm text-body">Proven algorithms and invariants to structure your solution:</p>
          <ul className="space-y-2.5 text-sm leading-relaxed text-body">
            {pattern.commonApproaches.map((approach, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent-hover" />
                <span>{approach}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-heading">
            <AlertTriangle aria-hidden="true" className="h-4 w-4 text-accent-hover" />
            <span>Common Pitfalls &amp; Edge Cases</span>
          </h2>
          <p className="text-sm text-body">Mistakes candidates commonly make during coding interviews:</p>
          {bullets(pattern.commonMistakes)}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="text-base font-bold text-heading">When to Use It</h2>
          {bullets(pattern.whenToUse)}
        </Card>
        <Card className="space-y-4">
          <h2 className="text-base font-bold text-heading">Important Concepts</h2>
          {bullets(pattern.importantConcepts)}
        </Card>
      </div>

      <section className="space-y-6 pt-2" aria-labelledby="practice-heading">
        <div className="space-y-1 border-b border-border/60 pb-4">
          <p className="tabular-nums text-xs font-semibold uppercase tracking-wider text-accent-hover">
            Practice progression
          </p>
          <h2 id="practice-heading" className="text-2xl font-bold text-heading">
            Curated Practice Problems ({questions.length})
          </h2>
          <p className="text-sm text-body">
            Ordered from easier to harder. Each problem reinforces a specific nuance of the {pattern.name} pattern.
          </p>
        </div>

        <PatternQuestionsList questions={questions} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-6">
        <Button href="/dsa-patterns" variant="ghost" size="sm">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to all patterns
        </Button>
        <Button href="/interview-questions" variant="secondary" size="sm">
          Interview questions
        </Button>
      </div>
    </Container>
  );
}

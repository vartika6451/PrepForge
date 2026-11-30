import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Lightbulb,
  Code2,
  Terminal,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  ArrowLeft
} from "lucide-react";
import {
  getInterviewQuestions,
  getInterviewQuestionBySlug,
  getTechnologyBySlug
} from "@/lib/data";
import { getInterviewCategoryName } from "@/data/interview-categories";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface PageProps {
  params: Promise<{ techSlug: string; slug: string }>;
}

export async function generateStaticParams() {
  const questions = getInterviewQuestions();
  return questions.map((q) => ({
    techSlug: q.technologySlug,
    slug: q.slug,
  }));
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { techSlug, slug } = await props.params;
  const question = getInterviewQuestionBySlug(techSlug, slug);

  if (!question) {
    return {
      title: "Question Not Found | PrepForge",
    };
  }

  return {
    title: `${question.title}: Technical Interview Guide`,
    description: question.explanation.slice(0, 160),
    openGraph: {
      title: `${question.title} | PrepForge`,
      description: question.explanation.slice(0, 160),
      type: "article",
    },
  };
}

export default async function InterviewQuestionDetailPage(props: PageProps) {
  const { techSlug, slug } = await props.params;
  const question = getInterviewQuestionBySlug(techSlug, slug);

  if (!question) {
    notFound();
  }

  const tech = getTechnologyBySlug(techSlug);
  const allQuestions = getInterviewQuestions();

  // Find related questions
  const relatedQuestions = allQuestions.filter(
    (q) =>
      q.id !== question.id &&
      (question.relatedQuestionSlugs?.includes(q.slug) || q.technologySlug === techSlug)
  ).slice(0, 2);

  return (
    <Container className="space-y-10 py-10 md:py-14">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs tabular-nums text-body" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-heading transition">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-border" />
        <Link href="/interview-questions" className="hover:text-heading transition">
          Interview Questions
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-border" />
        {tech && (
          <>
            <Link href={`/developer/${tech.slug}`} className="hover:text-heading transition">
              {tech.name}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-border" />
          </>
        )}
        <span className="text-accent-hover font-semibold truncate max-w-xs">{question.topic}</span>
      </nav>

      {/* Question Header Card */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Badge tone="accent">{tech?.name || getInterviewCategoryName(question.technologySlug)}</Badge>
            <Badge>{question.topic}</Badge>
          </div>
          <DifficultyBadge difficulty={question.difficulty} />
        </div>

        <h1 className="text-title font-bold leading-snug text-heading sm:text-display">
          {question.title}
        </h1>
      </Card>

      {/* Conceptual Breakdown */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-heading">
          <Lightbulb className="w-4 h-4 text-accent-hover" />
          <span>Conceptual Explanation &amp; Rationale</span>
        </div>
        <Card className="text-sm leading-relaxed whitespace-pre-line text-body">
          {question.explanation}
        </Card>
      </section>

      {/* Code Walkthrough (if present) */}
      {question.codeExample && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-heading">
            <Code2 className="w-4 h-4 text-accent-hover" />
            <span>Code Example &amp; Implementation Walkthrough</span>
          </div>
          <CodeBlock
            code={question.codeExample}
            language="typescript"
            title={`${question.topic} Code Demonstration`}
          />
        </section>
      )}

      {/* Output Prediction / Execution Trace (if present) */}
      {question.outputPrediction && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-heading">
            <Terminal className="w-4 h-4 text-accent-hover" />
            <span>Execution Flow &amp; Output Prediction</span>
          </div>
          <div className="p-5 rounded-card border border-border bg-code font-mono text-xs text-code-text leading-relaxed overflow-x-auto whitespace-pre-wrap shadow-card">
            {question.outputPrediction}
          </div>
        </section>
      )}

      {/* Key Takeaways Checklist */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-heading">
          <CheckCircle2 className="w-4 h-4 text-accent-hover" />
          <span>Key Interview Takeaways</span>
        </div>
        <Card className="space-y-3">
          {question.keyTakeaways.map((point, idx) => (
            <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-body">
              <span className="w-5 h-5 rounded-full bg-surface-secondary border border-border text-heading flex items-center justify-center shrink-0 mt-0.5 text-xs tabular-nums font-bold">
                {idx + 1}
              </span>
              <p className="leading-relaxed">{point}</p>
            </div>
          ))}
        </Card>
      </section>

      {/* Related Questions */}
      {relatedQuestions.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-border/60">
          <h2 className="text-base font-bold text-heading">Related Technical Questions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedQuestions.map((rel) => (
              <Link
                key={rel.id}
                href={`/interview-questions/${rel.technologySlug}/${rel.slug}`}
                className="group block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Card interactive className="flex h-full flex-col justify-between space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] tabular-nums text-accent-hover font-semibold uppercase">{rel.topic}</span>
                  <DifficultyBadge difficulty={rel.difficulty} />
                </div>
                <h3 className="text-sm font-bold text-heading group-hover:text-accent-hover transition">
                  {rel.title}
                </h3>
                <div className="flex items-center gap-1 text-xs text-accent-hover font-semibold pt-1">
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-6">
        <Button href="/interview-questions" variant="ghost" size="sm">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to all questions
        </Button>
        <Button href="/dsa-patterns" variant="secondary" size="sm">
          Practice DSA patterns
        </Button>
      </div>
    </Container>
  );
}

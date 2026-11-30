import React from "react";
import type { Metadata } from "next";
import { getInterviewQuestions } from "@/lib/data";
import { INTERVIEW_CATEGORIES } from "@/data/interview-categories";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { InterviewDirectory } from "@/components/interview/InterviewDirectory";

export const metadata: Metadata = {
  title: "Technical Interview Questions & Detailed Explanations",
  description:
    "Explore high-frequency software engineering interview questions with rigorous explanations, execution diagrams, output predictions, and practical code examples.",
  openGraph: {
    title: "Technical Interview Questions | PrepForge",
    description: "High-frequency interview questions with explanations, output predictions and code examples.",
    type: "website",
  },
};

export default function InterviewQuestionsPage() {
  const questions = getInterviewQuestions();

  return (
    <Container className="space-y-8 py-10 md:py-14">
      <PageHeader
        eyebrow="Curated technical questions"
        title="Technical Interview Questions"
        description="Deep technical concepts that companies ask about often. Each question has an original explanation, output predictions, code examples and the reasoning behind them."
        actions={
          <Button href="/developer/interview" variant="secondary" size="sm">
            Interview hub
          </Button>
        }
      />

      <ul className="flex flex-wrap gap-2" aria-label="Question summary">
        <li>
          <Badge tone="accent">{questions.length} questions</Badge>
        </li>
        <li>
          <Badge>{INTERVIEW_CATEGORIES.length} categories</Badge>
        </li>
      </ul>

      <InterviewDirectory questions={questions} categories={INTERVIEW_CATEGORIES} />
    </Container>
  );
}

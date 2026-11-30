import React from "react";
import type { Metadata } from "next";
import { getPatterns, getQuestionsForPattern } from "@/lib/data";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PatternDirectory } from "@/components/dsa/PatternDirectory";

export const metadata: Metadata = {
  title: "22 DSA Patterns Directory",
  description:
    "Master the 22 essential Data Structures and Algorithms problem-solving patterns. Learn recognition cues, common mistakes, and practice curated LeetCode problems.",
  openGraph: {
    title: "22 DSA Patterns Directory | PrepForge",
    description: "Recognition cues, common mistakes and curated problems for 22 DSA patterns.",
    type: "website",
  },
};

export default function DSAPatternsPage() {
  const patterns = getPatterns();

  const questionCounts: Record<string, number> = {};
  const questionIdsByPattern: Record<string, string[]> = {};
  for (const pat of patterns) {
    const ids = getQuestionsForPattern(pat.slug).map(q => q.id);
    questionIdsByPattern[pat.slug] = ids;
    questionCounts[pat.slug] = ids.length;
  }

  const totalQuestions = Object.values(questionCounts).reduce((sum, n) => sum + n, 0);
  const categoryCount = new Set(patterns.map(p => p.category)).size;

  return (
    <Container className="space-y-8 py-10 md:py-14">
      <PageHeader
        eyebrow="Curated problem-solving framework"
        title="DSA Patterns Directory"
        description="Learn to spot the structural hints in a problem statement, avoid common traps, and practice with curated problem links."
        actions={
          <Button href="/roadmaps" variant="secondary" size="sm">
            View roadmaps
          </Button>
        }
      />

      <ul className="flex flex-wrap gap-2" aria-label="Directory summary">
        <li>
          <Badge tone="accent">{patterns.length} patterns</Badge>
        </li>
        <li>
          <Badge>{categoryCount} categories</Badge>
        </li>
        <li>
          <Badge>{totalQuestions} curated problems</Badge>
        </li>
      </ul>

      <PatternDirectory
        patterns={patterns}
        questionCounts={questionCounts}
        questionIdsByPattern={questionIdsByPattern}
      />
    </Container>
  );
}

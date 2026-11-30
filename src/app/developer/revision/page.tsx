import React from "react";
import type { Metadata } from "next";
import { getWebDevQuestionSummaries } from "@/lib/data/web-dev";
import { RevisionQueueView } from "@/components/web-dev/RevisionQueueView";

export const metadata: Metadata = {
  title: "Revision Queue & Mistake Journal | PrepForge Web Dev",
  description:
    "Review scheduled interview questions based on spaced repetition intervals and study recorded mistake takeaways.",
};

export default function RevisionPage() {
  return (
    <div className="min-h-screen bg-canvas text-heading">
      <React.Suspense fallback={<div className="min-h-screen bg-canvas" />}>
        <RevisionQueueView questions={getWebDevQuestionSummaries()} />
      </React.Suspense>
    </div>
  );
}

import React from "react";
import { MessageSquareText, Bug, Code2 } from "lucide-react";
import { PracticeMode, QuestionDifficulty, WebDevTopicId } from "@/types/web-dev";
import { WEB_DEV_TOPICS } from "@/data/web-dev-topics";

export function formatModeLabel(mode: PracticeMode): string {
  switch (mode) {
    case "explain":
      return "Explain";
    case "debug":
      return "Debug";
    case "build":
      return "Build";
  }
}

export function formatDifficultyLabel(diff: QuestionDifficulty): string {
  switch (diff) {
    case "foundation":
      return "Foundation";
    case "applied":
      return "Applied";
    case "challenge":
      return "Challenge";
  }
}

export function ModeBadge({ mode, className = "" }: { mode: PracticeMode; className?: string }) {
  if (mode === "explain") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border border-border bg-surface text-heading ${className}`}
      >
        <MessageSquareText className="w-3 h-3 text-accent-hover" />
        <span>Explain</span>
      </span>
    );
  }

  if (mode === "debug") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border border-border bg-surface text-heading ${className}`}
      >
        <Bug className="w-3 h-3 text-accent-hover" />
        <span>Debug</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border border-border bg-surface text-heading ${className}`}
    >
      <Code2 className="w-3 h-3 text-accent-hover" />
      <span>Build</span>
    </span>
  );
}

export function WebDevDifficultyBadge({
  difficulty,
  className = "",
}: {
  difficulty: QuestionDifficulty;
  className?: string;
}) {
  let styleClass = "";
  if (difficulty === "foundation") {
    styleClass = "border-border bg-surface-secondary text-body";
  } else if (difficulty === "applied") {
    styleClass = "border-border bg-surface text-heading font-medium";
  } else {
    styleClass = "border-accent/40 bg-accent-muted/40 text-heading font-semibold";
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${styleClass} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
      {formatDifficultyLabel(difficulty)}
    </span>
  );
}

export function TopicBadge({
  topicId,
  className = "",
}: {
  topicId: WebDevTopicId;
  className?: string;
}) {
  const topic = WEB_DEV_TOPICS.find((t) => t.id === topicId);
  const name = topic ? topic.name : topicId;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs tabular-nums border border-border bg-surface-secondary text-heading ${className}`}
    >
      {name}
    </span>
  );
}

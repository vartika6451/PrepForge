"use client";

import React from "react";
import { Check, CheckCircle2 } from "lucide-react";
import type { WebDevQuestionSummary, WebDevTopicId } from "@/types/web-dev";
import type { WebDevTopicWithCount } from "@/lib/data/web-dev";
import { useUserPracticeStore } from "@/lib/web-dev-progress";

interface TopicGridProps {
  topics: WebDevTopicWithCount[];
  questions: WebDevQuestionSummary[];
  activeTopic: WebDevTopicId | "all";
  onSelectTopic: (topicId: WebDevTopicId | "all") => void;
}

export function TopicGrid({ topics, questions, activeTopic, onSelectTopic }: TopicGridProps) {
  const store = useUserPracticeStore();
  const allQuestions = questions;

  const handleToggle = (topicId: WebDevTopicId | "all") => {
    onSelectTopic(topicId);
  };

  return (
    <section aria-labelledby="topics-heading" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span
          id="topics-heading"
          className="text-[11px] tabular-nums uppercase tracking-wider text-body font-semibold"
        >
          Explore By Discipline
        </span>
        {activeTopic !== "all" && (
          <button
            onClick={() => handleToggle("all")}
            type="button"
            className="text-xs tabular-nums text-body hover:text-accent-hover transition cursor-pointer"
          >
            Show all disciplines
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleToggle("all")}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
            activeTopic === "all"
              ? "bg-accent text-white border-accent shadow-xs"
              : "bg-surface-secondary text-heading hover:bg-nav border-border"
          }`}
        >
          All Topics ({allQuestions.length})
        </button>

        {topics.map((topic) => {
          const isSelected = activeTopic === topic.id;
          const questionsInTopic = allQuestions.filter((q) => q.topic === topic.id);
          const completedInTopic = questionsInTopic.filter(
            (q) => store.attempts[q.slug]?.status === "completed"
          ).length;

          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => handleToggle(isSelected ? "all" : topic.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                isSelected
                  ? "bg-accent text-white border-accent shadow-xs"
                  : "bg-surface-secondary text-heading hover:bg-nav border-border"
              }`}
            >
              {completedInTopic > 0 && !isSelected && (
                <CheckCircle2 className="w-3 h-3 text-accent-hover" />
              )}
              {isSelected && <Check className="w-3 h-3 text-white" />}
              <span>{topic.name}</span>
              <span
                className={`text-[10px] tabular-nums ${
                  isSelected ? "text-white/80" : "text-body"
                }`}
              >
                ({topic.count})
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

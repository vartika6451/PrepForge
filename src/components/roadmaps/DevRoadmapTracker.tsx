"use client";

import React from "react";
import Link from "next/link";
import { Check, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import {
  DEV_ROADMAP_LEVELS,
  DEV_ROADMAP_LEVEL_LABELS,
  getRoadmapProgressPercent,
  getTopicsByLevel,
  type DevRoadmap
} from "@/data/dev-roadmaps";
import { BookmarkProvider } from "@/components/bookmarks/BookmarkProvider";
import { BookmarkButton } from "@/components/bookmarks/BookmarkButton";
import { makeRoadmapTopicItemId } from "@/lib/bookmarks";
import { ProgressBar } from "./ProgressBar";
import { useRoadmapProgress } from "./useRoadmapProgress";

interface DevRoadmapTrackerProps {
  roadmap: DevRoadmap;
}

/** Level tabs with a topic checklist, resources and an overall progress bar. */
export function DevRoadmapTracker({ roadmap }: DevRoadmapTrackerProps) {
  const { status, progress, pending, error, toggle } = useRoadmapProgress();
  const completed = progress[roadmap.id] ?? [];
  const done = new Set(completed);
  const percent = getRoadmapProgressPercent(roadmap, completed);
  const signedIn = status === "ready";

  const tabs: TabItem[] = DEV_ROADMAP_LEVELS.map(level => {
    const topics = getTopicsByLevel(roadmap, level);
    const levelDone = topics.filter(t => done.has(t.id)).length;
    return {
      id: level,
      label: `${DEV_ROADMAP_LEVEL_LABELS[level]} (${signedIn ? `${levelDone}/` : ""}${topics.length})`,
      content: (
        <ol className="space-y-4">
          {topics.map(topic => {
            const checked = done.has(topic.id);
            const inputId = `${roadmap.id}-${topic.id}`;
            return (
              <li key={topic.id}>
                <Card padding="md" className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="relative mt-0.5 inline-flex h-5 w-5 shrink-0">
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={checked}
                        disabled={!signedIn || pending === `${roadmap.id}:${topic.id}`}
                        onChange={event => void toggle(roadmap.id, topic.id, event.target.checked)}
                        className="peer h-5 w-5 cursor-pointer appearance-none rounded border-2 border-heading/70 bg-surface checked:border-accent checked:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
                      />
                      <Check
                        aria-hidden="true"
                        strokeWidth={3}
                        className="pointer-events-none absolute inset-0 m-auto h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100"
                      />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <label htmlFor={inputId} className="text-base font-semibold text-heading">
                        {topic.title}
                      </label>
                      <p className="text-sm text-body">{topic.summary}</p>
                    </div>
                    <BookmarkButton
                      itemType="roadmap_topic"
                      itemId={makeRoadmapTopicItemId(roadmap.id, topic.id)}
                      label={topic.title}
                    />
                  </div>
                  <ul className="flex flex-wrap gap-2 pl-8" aria-label={`Resources for ${topic.title}`}>
                    {topic.resources.map(res => (
                      <li key={res.url}>
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-2.5 py-1 text-xs text-heading transition-colors hover:border-accent hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          {res.title}
                          <span
                            className={`rounded-full border bg-surface px-2 py-px text-[11px] font-semibold ${
                              res.pricing === "Paid"
                                ? "border-status-warning/50 text-status-warning"
                                : "border-status-success/50 text-status-success"
                            }`}
                          >
                            {res.pricing}
                          </span>
                          <ExternalLink aria-hidden="true" className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </Card>
              </li>
            );
          })}
        </ol>
      )
    };
  });

  return (
    <div className="space-y-6">
      <Card padding="md" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-heading">Your progress</h2>
          {signedIn && <span className="tabular-nums text-sm text-body">{percent}%</span>}
        </div>
        {signedIn && <ProgressBar value={percent} label={`${roadmap.title} progress`} />}
        {status === "loading" && <p className="text-sm text-body">Loading your progress...</p>}
        {status === "guest" && (
          <p className="text-sm text-body">
            <Link href="/login" className="font-semibold text-accent-hover underline">
              Sign in
            </Link>{" "}
            to tick off topics and save your progress.
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="text-sm text-status-danger">
            Could not load your progress. Refresh the page to try again.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-status-danger">
            {error}
          </p>
        )}
      </Card>
      <BookmarkProvider types={["roadmap_topic"]}>
        <Tabs tabs={tabs} label={`${roadmap.title} levels`} />
      </BookmarkProvider>
    </div>
  );
}

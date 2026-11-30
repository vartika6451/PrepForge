"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Layers, Bookmark, Play, CheckCheck, Trash2 } from "lucide-react";
import type { Project } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { ProgressBar } from "@/components/roadmaps/ProgressBar";
import { getMilestonePercent, type ProjectStatus } from "@/lib/project-progress";
import { useProjectProgress } from "./useProjectProgress";

interface ProjectTrackerProps {
  project: Pick<Project, "id" | "title" | "milestones">;
}

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  saved: "Saved",
  in_progress: "In progress",
  completed: "Completed"
};

/** Save, start and complete controls, milestone checklist, progress bar and personal notes for one project. */
export function ProjectTracker({ project }: ProjectTrackerProps) {
  const { loadStatus, projects, saving, error, setStatus, saveNotes, toggleMilestone, remove } = useProjectProgress();
  // null means the textarea shows the saved notes. A string is an unsaved edit.
  const [draft, setDraft] = useState<string | null>(null);

  const signedIn = loadStatus === "ready";
  const entry = projects[project.id];
  const status = entry?.status;
  const done = entry?.milestoneIds ?? [];
  const percent = getMilestonePercent(
    project.milestones.map(m => m.id),
    done
  );
  const notes = draft ?? entry?.notes ?? "";

  const handleSaveNotes = async () => {
    const ok = await saveNotes(project.id, notes);
    if (ok) setDraft(null);
  };

  return (
    <section className="space-y-6" aria-labelledby="project-tracker-heading">
      <div className="flex items-center gap-2 text-base font-bold text-heading">
        <Layers aria-hidden="true" className="h-5 w-5 text-accent-hover" />
        <h2 id="project-tracker-heading">Milestones and progress</h2>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-body">
            <span>Status:</span>
            {status ? (
              <Badge tone={status === "completed" ? "success" : "accent"}>{STATUS_LABELS[status]}</Badge>
            ) : (
              <Badge>Not started</Badge>
            )}
          </div>
          {signedIn && (
            <div className="flex flex-wrap gap-2">
              {!entry && (
                <Button size="sm" variant="secondary" disabled={saving} onClick={() => void setStatus(project.id, "saved")}>
                  <Bookmark aria-hidden="true" className="h-4 w-4" />
                  Save project
                </Button>
              )}
              {(!entry || status === "saved") && (
                <Button size="sm" disabled={saving} onClick={() => void setStatus(project.id, "in_progress")}>
                  <Play aria-hidden="true" className="h-4 w-4" />
                  Start project
                </Button>
              )}
              {entry && status !== "completed" && (
                <Button size="sm" variant="secondary" disabled={saving} onClick={() => void setStatus(project.id, "completed")}>
                  <CheckCheck aria-hidden="true" className="h-4 w-4" />
                  Mark complete
                </Button>
              )}
              {status === "completed" && (
                <Button size="sm" variant="secondary" disabled={saving} onClick={() => void setStatus(project.id, "in_progress")}>
                  Reopen
                </Button>
              )}
              {entry && (
                <Button size="sm" variant="ghost" disabled={saving} onClick={() => void remove(project.id)}>
                  <Trash2 aria-hidden="true" className="h-4 w-4" />
                  Stop tracking
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs tabular-nums text-body">
            <span>Milestones</span>
            <span>
              {done.length} of {project.milestones.length} ({percent}%)
            </span>
          </div>
          <ProgressBar value={percent} label={`${project.title} milestone progress`} />
        </div>

        {loadStatus === "guest" && (
          <p className="text-sm text-body">
            <Link href="/login" className="font-semibold text-accent-hover underline">
              Sign in
            </Link>{" "}
            to save this project, check off milestones and keep private notes.
          </p>
        )}
        {loadStatus === "error" && (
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

      <ol className="space-y-4">
        {project.milestones.map((milestone, idx) => {
          const checked = done.includes(milestone.id);
          const inputId = `milestone-${milestone.id}`;
          return (
            <li key={milestone.id}>
              <Card className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge className="tabular-nums uppercase">{milestone.phase}</Badge>
                  <span className="text-xs tabular-nums text-body">
                    Step {idx + 1} of {project.milestones.length}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    disabled={!signedIn || saving}
                    onChange={event => void toggleMilestone(project.id, milestone.id, event.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-accent disabled:opacity-50"
                  />
                  <label htmlFor={inputId} className="text-base font-bold text-heading">
                    {milestone.title}
                  </label>
                </div>
                <ul className="space-y-2 pl-7 text-xs text-body">
                  {milestone.tasks.map(task => (
                    <li key={task} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          );
        })}
      </ol>

      {signedIn && (
        <Card className="space-y-3">
          <Textarea
            id={`notes-${project.id}`}
            label="Personal notes"
            hint="Only you can see these. Up to 5000 characters."
            maxLength={5000}
            rows={5}
            value={notes}
            onChange={event => setDraft(event.target.value)}
          />
          <Button size="sm" disabled={saving || draft === null} onClick={() => void handleSaveNotes()}>
            Save notes
          </Button>
        </Card>
      )}
    </section>
  );
}

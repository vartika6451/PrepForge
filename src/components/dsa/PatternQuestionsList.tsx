"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ExternalLink, CheckCircle2, Circle, Bookmark, BookmarkCheck, Search, NotebookPen } from "lucide-react";
import type { DSAQuestion } from "@/types";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { PlatformBadge } from "@/components/ui/PlatformBadge";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";
import { QuestionNotesPanel, revisionDateFromToday } from "@/components/dsa/QuestionNotesPanel";

interface UserProgress {
  status?: string;
  isBookmarked?: boolean;
  personalNotes?: string;
  hasRevisionScheduled?: boolean;
  /** YYYY-MM-DD of the open revision, if any. */
  nextRevisionDate?: string | null;
}

function todayIso(): string {
  return new Date().toISOString().split("T")[0];
}

function revisionLabel(p: UserProgress | undefined): string | null {
  if (!p?.hasRevisionScheduled || !p.nextRevisionDate) return null;
  const date = p.nextRevisionDate.slice(0, 10);
  return date < todayIso() ? `Revision overdue (${date})` : `Revision due ${date}`;
}

interface PatternQuestionsListProps {
  questions: DSAQuestion[];
}

export function PatternQuestionsList({ questions }: PatternQuestionsListProps) {
  const { user } = useAuth();

  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all"); // all, solved, not_started
  const [query, setQuery] = useState("");

  // User state map: questionId -> { status, isBookmarked }
  const [userProgressMap, setUserProgressMap] = useState<Record<string, UserProgress>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [openNotesId, setOpenNotesId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetch("/api/questions?type=dsa")
        .then(res => res.json())
        .then(data => {
          if (data.questions) {
            const map: Record<string, UserProgress> = {};
            for (const q of data.questions) {
              map[q.id] = {
                status: q.user_status,
                isBookmarked: q.is_bookmarked,
                personalNotes: q.personal_notes ?? "",
                hasRevisionScheduled: Boolean(q.has_revision_scheduled),
                nextRevisionDate: q.next_revision_date ?? null
              };
            }
            setUserProgressMap(map);
          }
        })
        .catch(err => console.error(err));
    }
  }, [user]);

  async function handleToggleSolved(qId: string, currentStatus: string) {
    if (!user) {
      alert("Please sign in to track your solving progress.");
      return;
    }
    setUpdatingId(qId);
    const newStatus = currentStatus === "solved" ? "not_started" : "solved";

    try {
      const res = await fetch(`/api/questions/${qId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          // Only schedule when no open revision exists, so repeat toggles do not stack reminders.
          scheduleRevision: newStatus === "solved" && !userProgressMap[qId]?.hasRevisionScheduled
        })
      });
      if (res.ok) {
        setUserProgressMap(prev => ({
          ...prev,
          [qId]: {
            ...prev[qId],
            status: newStatus,
            ...(newStatus === "solved" && !prev[qId]?.hasRevisionScheduled
              ? { hasRevisionScheduled: true, nextRevisionDate: revisionDateFromToday(3) }
              : {})
          }
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleToggleBookmark(qId: string) {
    if (!user) {
      alert("Please sign in to bookmark questions.");
      return;
    }
    try {
      const res = await fetch(`/api/questions/${qId}/bookmark`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setUserProgressMap(prev => ({
          ...prev,
          [qId]: {
            ...prev[qId],
            isBookmarked: data.isBookmarked
          }
        }));
      }
    } catch (err) {
      console.error(err);
    }
  }

  const difficulties = ["all", "Easy", "Medium", "Hard"];
  // Only offer platforms that actually appear in this pattern's list.
  const platforms = ["all", ...Array.from(new Set(questions.map(q => q.platform)))];

  const filtered = useMemo(() => {
    return questions.filter(q => {
      const matchDiff =
        selectedDifficulty === "all" ||
        q.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();
      const matchPlat =
        selectedPlatform === "all" ||
        q.platform.toLowerCase() === selectedPlatform.toLowerCase();
      const matchQuery =
        query.trim() === "" ||
        q.title.toLowerCase().includes(query.toLowerCase()) ||
        q.editorialNote.toLowerCase().includes(query.toLowerCase());

      const progress = userProgressMap[q.id];
      const isSolved = progress?.status === "solved" || progress?.status === "mastered";

      let matchStatus = true;
      if (selectedStatus === "solved") matchStatus = isSolved;
      else if (selectedStatus === "not_started") matchStatus = !isSolved;
      else if (selectedStatus === "revision") matchStatus = Boolean(progress?.hasRevisionScheduled);

      return matchDiff && matchPlat && matchQuery && matchStatus;
    });
  }, [questions, selectedDifficulty, selectedPlatform, selectedStatus, query, userProgressMap]);

  const solvedCount = questions.filter(q => {
    const st = userProgressMap[q.id]?.status;
    return st === "solved" || st === "mastered";
  }).length;

  return (
    <div className="space-y-6">
      {/* Per-pattern progress (signed-in users only, from real data) */}
      {user && (
        <div className="p-4 rounded-xl border border-border bg-surface text-xs space-y-2">
          <div className="flex items-center justify-between tabular-nums text-body">
            <span>Pattern progress</span>
            <span>
              <strong className="text-heading">{solvedCount}</strong> of {questions.length} completed
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Pattern completion"
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={solvedCount}
            className="h-2 rounded-full bg-surface-secondary border border-border overflow-hidden"
          >
            <div
              className="h-full bg-accent"
              style={{ width: `${questions.length ? (solvedCount / questions.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      {/* Question Filters Bar */}
      <div className="p-4 rounded-xl border border-border bg-surface flex flex-wrap items-center justify-between gap-4 text-xs">
        {/* Search */}
        <div className="relative min-w-[200px] flex-1">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-body" />
          <label htmlFor="pattern-question-filter" className="sr-only">
            Filter problems in this pattern
          </label>
          <input
            id="pattern-question-filter"
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Filter problems in this pattern..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-surface-secondary border border-border text-xs text-heading placeholder:text-body focus:outline-none focus:border-accent"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-body tabular-nums">Status:</span>
          {[
            { id: "all", label: "All" },
            { id: "solved", label: "Solved" },
            { id: "not_started", label: "To Solve" },
            { id: "revision", label: "Revision" }
          ].map(s => (
            <button
              key={s.id}
              type="button"
              aria-pressed={selectedStatus === s.id}
              onClick={() => setSelectedStatus(s.id)}
              className={`px-2.5 py-1 rounded-md transition ${
                selectedStatus === s.id
                  ? "bg-accent text-white font-medium"
                  : "bg-surface text-body border border-border"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-body tabular-nums font-medium">Difficulty:</span>
          {difficulties.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={selectedDifficulty === d}
              onClick={() => setSelectedDifficulty(d)}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                selectedDifficulty === d
                  ? "bg-accent text-white font-medium"
                  : "bg-surface-secondary text-heading hover:bg-border-subtle border border-border"
              }`}
            >
              {d === "all" ? "All" : d}
            </button>
          ))}
        </div>

        {/* Platform Filter (hidden when every problem is on one platform) */}
        {platforms.length > 2 && (
        <div className="flex items-center gap-1.5">
          <span className="text-body tabular-nums font-medium">Platform:</span>
          {platforms.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={selectedPlatform === p}
              onClick={() => setSelectedPlatform(p)}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                selectedPlatform === p
                  ? "bg-accent text-white font-medium"
                  : "bg-surface-secondary text-heading hover:bg-border-subtle border border-border"
              }`}
            >
              {p === "all" ? "All" : p}
            </button>
          ))}
        </div>
        )}
      </div>

      {/* Questions Cards List */}
      {filtered.length === 0 ? (
        <StateMessage title="No problems matched the selected filters." />
      ) : (
        <div className="space-y-3">
          {filtered.map(question => {
            const userP = userProgressMap[question.id];
            const isSolved = userP?.status === "solved" || userP?.status === "mastered";
            const isBookmarked = userP?.isBookmarked;

            return (
              <div
                key={question.id}
                className={`p-5 rounded-xl border transition flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-4 ${
                  isSolved
                    ? "bg-surface-secondary border-border"
                    : "bg-surface-secondary border-border hover:border-accent"
                }`}
              >
                <div className="flex items-start gap-3.5 flex-1 max-w-3xl">
                  {/* Solved Toggle Checkbox */}
                  <button
                    type="button"
                    onClick={() => handleToggleSolved(question.id, userP?.status || "not_started")}
                    disabled={updatingId === question.id}
                    aria-label={`${isSolved ? "Mark as unsolved" : "Mark as solved"}: ${question.title}`}
                    aria-pressed={isSolved}
                    className="mt-1 text-body hover:text-status-success transition"
                  >
                    {isSolved ? (
                      <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-status-success" />
                    ) : (
                      <Circle aria-hidden="true" className="w-5 h-5 text-body" />
                    )}
                  </button>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] tabular-nums text-body bg-surface border border-border">
                        Step {questions.indexOf(question) + 1}
                      </span>
                      <DifficultyBadge difficulty={question.difficulty} />
                      <PlatformBadge platform={question.platform} />
                      {revisionLabel(userP) && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] tabular-nums text-status-info bg-surface border border-border">
                          {revisionLabel(userP)}
                        </span>
                      )}
                      {isSolved && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] tabular-nums text-status-success bg-surface-secondary border border-border">
                          Solved
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-heading">
                      {question.title}
                    </h4>

                    <p className="text-xs text-body leading-relaxed">
                      <strong className="text-body tabular-nums">Strategy Note: </strong>
                      {question.editorialNote}
                    </p>
                  </div>
                </div>

                {/* Actions: Bookmark & External Link */}
                <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => handleToggleBookmark(question.id)}
                    className="p-2 rounded-xl border border-border bg-surface-secondary text-body hover:text-accent-hover hover:border-accent transition"
                    aria-label={isBookmarked ? `Remove bookmark: ${question.title}` : `Bookmark: ${question.title}`}
                    aria-pressed={Boolean(isBookmarked)}
                  >
                    {isBookmarked ? (
                      <BookmarkCheck aria-hidden="true" className="w-4 h-4 text-accent-hover" />
                    ) : (
                      <Bookmark aria-hidden="true" className="w-4 h-4" />
                    )}
                  </button>

                  {user && (
                    <button
                      type="button"
                      onClick={() => setOpenNotesId(openNotesId === question.id ? null : question.id)}
                      className="p-2 rounded-xl border border-border bg-surface-secondary text-body hover:text-accent-hover hover:border-accent transition"
                      aria-label={`${openNotesId === question.id ? "Hide" : "Show"} notes and revision: ${question.title}`}
                      aria-expanded={openNotesId === question.id}
                      aria-controls={`notes-panel-${question.id}`}
                    >
                      <NotebookPen aria-hidden="true" className={`w-4 h-4 ${userP?.personalNotes ? "text-accent-hover" : ""}`} />
                    </button>
                  )}

                  <a
                    href={question.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-accent hover:bg-accent-hover border border-accent transition group"
                  >
                    <span>Solve on {question.platform}</span>
                    <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                  </a>
                </div>

                {user && openNotesId === question.id && (
                  <div id={`notes-panel-${question.id}`} className="w-full">
                    <QuestionNotesPanel
                      questionId={question.id}
                      title={question.title}
                      status={userP?.status || "not_started"}
                      initialNotes={userP?.personalNotes ?? ""}
                      hasRevisionScheduled={Boolean(userP?.hasRevisionScheduled)}
                      onNotesSaved={notes =>
                        setUserProgressMap(prev => ({
                          ...prev,
                          [question.id]: { ...prev[question.id], status: prev[question.id]?.status || "not_started", personalNotes: notes }
                        }))
                      }
                      onRevisionScheduled={date =>
                        setUserProgressMap(prev => ({
                          ...prev,
                          [question.id]: {
                            ...prev[question.id],
                            status: prev[question.id]?.status || "not_started",
                            hasRevisionScheduled: true,
                            nextRevisionDate: date
                          }
                        }))
                      }
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  RefreshCw,
  X
} from "lucide-react";
import type { InterviewQuestion } from "@/types";
import type { InterviewCategory } from "@/data/interview-categories";
import { getInterviewCategorySlug } from "@/data/interview-categories";
import {
  filterInterviewQuestions,
  getCategoryProgress,
  isRevised,
  type InterviewViewFilter
} from "@/lib/interview-progress";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { ProgressBar } from "@/components/roadmaps/ProgressBar";
import { useInterviewState } from "./useInterviewState";

interface InterviewDirectoryProps {
  questions: InterviewQuestion[];
  categories: InterviewCategory[];
}

const VIEW_OPTIONS: { id: InterviewViewFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unrevised", label: "Unrevised only" },
  { id: "revised", label: "Revised" },
  { id: "bookmarked", label: "Bookmarked only" }
];

const PAGE_SIZE = 12;

function formatRevised(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString();
}

export function InterviewDirectory({ questions, categories }: InterviewDirectoryProps) {
  const { user } = useAuth();
  const state = useInterviewState(user?.id ?? null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [view, setView] = useState<InterviewViewFilter>("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // The reveal count is tied to the filter key, so changing any filter returns to the first page.
  const filterKey = `${search}|${category}|${difficulty}|${view}`;
  const [reveal, setReveal] = useState({ key: "", count: PAGE_SIZE });

  const isGuest = state.status === "guest";

  const categoryProgress = useMemo(
    () => getCategoryProgress(questions, state.items, getInterviewCategorySlug),
    [questions, state.items]
  );

  const filtered = useMemo(
    () =>
      filterInterviewQuestions(
        questions,
        { search, category, difficulty, view },
        state.items,
        getInterviewCategorySlug
      ),
    [questions, search, category, difficulty, view, state.items]
  );

  const visibleCount = reveal.key === filterKey ? reveal.count : PAGE_SIZE;
  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;

  const revisedTotal = questions.filter(q => isRevised(state.items[q.id])).length;

  const hasActiveFilters = search !== "" || category !== "all" || difficulty !== "all" || view !== "all";

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setDifficulty("all");
    setView("all");
  }

  function toggleExpanded(id: string) {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const categoryName = (slug: string) => categories.find(c => c.slug === getInterviewCategorySlug(slug))?.name ?? slug;

  return (
    <div className="space-y-8">
      {/* Topic-wise progress */}
      <section aria-labelledby="interview-progress-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="interview-progress-heading" className="text-lg font-bold text-heading">
            Topic-wise progress
          </h2>
          {isGuest ? (
            <p className="text-sm text-body">
              <Link href="/login" className="font-semibold text-accent-hover underline">
                Sign in
              </Link>{" "}
              to bookmark questions and track what you have revised.
            </p>
          ) : (
            <p className="text-sm text-body">
              {revisedTotal} of {questions.length} questions revised
            </p>
          )}
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(c => {
            const progress = categoryProgress[c.slug] ?? { total: 0, revised: 0, percent: 0 };
            const active = category === c.slug;
            return (
              <li key={c.slug}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(active ? "all" : c.slug)}
                  className={`w-full cursor-pointer rounded-card border p-3 text-left transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    active ? "border-accent bg-accent/10" : "border-border bg-surface hover:border-accent"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold text-heading">
                    {c.name}
                    <span className="text-xs font-normal text-body">
                      {progress.revised}/{progress.total} revised
                    </span>
                  </span>
                  <ProgressBar value={progress.percent} label={`${c.name} revision progress`} className="mt-2" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Search and filters */}
      <Card padding="none" className="space-y-4 p-4 sm:p-6" role="search" aria-label="Filter interview questions">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            id="interview-search"
            type="search"
            label="Search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Title, topic or keyword"
          />
          <Select
            id="interview-category"
            label="Category"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map(c => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select
            id="interview-difficulty"
            label="Difficulty"
            value={difficulty}
            onChange={e => setDifficulty(e.target.value)}
          >
            <option value="all">All difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Personal view">
            {VIEW_OPTIONS.map(option => {
              const needsAccount = option.id !== "all";
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={view === option.id}
                  disabled={isGuest && needsAccount}
                  onClick={() => setView(option.id)}
                  className={`min-h-8 cursor-pointer rounded-control px-3 py-1 font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
                    view === option.id
                      ? "bg-accent text-accent-text"
                      : "border border-border bg-surface text-heading hover:bg-surface-secondary"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <span className="tabular-nums text-body" aria-live="polite">
              Showing {filtered.length} of {questions.length} questions
            </span>
            {hasActiveFilters && (
              <Button type="button" variant="secondary" size="sm" onClick={clearFilters}>
                <X aria-hidden="true" className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      {state.error && (
        <p role="alert" className="text-sm text-status-danger">
          {state.error}
        </p>
      )}
      {state.status === "error" && (
        <p role="status" className="text-sm text-body">
          Your saved progress could not be loaded. Questions are still readable.
        </p>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-10 w-10" />}
          title="No interview questions matched"
          description="Try different search terms or clear the category, difficulty and view filters."
          action={
            <Button onClick={clearFilters} size="sm">
              Clear all filters
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {visible.map(q => {
            const item = state.items[q.id];
            const isOpen = expanded.has(q.id);
            const isMastered = item?.status === "mastered" || item?.status === "solved";
            const isBookmarked = Boolean(item?.isBookmarked);
            const revisedCount = item?.revisedCount ?? 0;
            const busy = state.pendingId === q.id;
            const panelId = `answer-${q.id}`;

            return (
              <li key={q.id}>
                <article className="rounded-card border border-border bg-surface p-5 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="accent">{categoryName(q.technologySlug)}</Badge>
                      <span className="text-xs tabular-nums text-body">{q.topic}</span>
                      <DifficultyBadge difficulty={q.difficulty} />
                      {revisedCount > 0 && (
                        <Badge tone="success">
                          Revised {revisedCount}x
                          {item?.lastRevisedAt ? `, last ${formatRevised(item.lastRevisedAt)}` : ""}
                        </Badge>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isGuest || busy}
                      onClick={() => state.toggleBookmark(q.id)}
                      aria-pressed={isBookmarked}
                      aria-label={isBookmarked ? `Remove bookmark: ${q.title}` : `Bookmark: ${q.title}`}
                      className="rounded-control p-1.5 text-body hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBookmarked ? (
                        <BookmarkCheck aria-hidden="true" className="h-5 w-5 text-accent-hover" />
                      ) : (
                        <Bookmark aria-hidden="true" className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-heading">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleExpanded(q.id)}
                      className="flex w-full cursor-pointer items-start justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <span>{q.title}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`mt-1 h-5 w-5 shrink-0 text-body transition-transform motion-reduce:transition-none ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div id={panelId} className="mt-4 space-y-4 border-t border-border pt-4">
                      <p className="whitespace-pre-line text-sm leading-relaxed text-body">{q.explanation}</p>
                      {q.codeExample && <CodeBlock code={q.codeExample} title="Example" />}
                      {q.outputPrediction && (
                        <p className="text-sm text-body">
                          <span className="font-semibold text-heading">Expected output: </span>
                          <span className="whitespace-pre-line tabular-nums">{q.outputPrediction}</span>
                        </p>
                      )}
                      <div>
                        <h4 className="text-sm font-semibold text-heading">Key takeaways</h4>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-body">
                          {q.keyTakeaways.map(t => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>
                      <Link
                        href={`/interview-questions/${q.technologySlug}/${q.slug}`}
                        className="text-sm font-semibold text-accent-hover underline"
                      >
                        Open full guide
                      </Link>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-3">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={isGuest || busy}
                      onClick={() => state.markRevised(q.id)}
                    >
                      <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
                      Mark as revised
                    </Button>
                    <button
                      type="button"
                      disabled={isGuest || busy}
                      aria-pressed={isMastered}
                      onClick={() => state.toggleMastered(q.id, !isMastered)}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-control px-2 text-xs font-medium text-body hover:text-status-success focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isMastered ? (
                        <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-status-success" />
                      ) : (
                        <Circle aria-hidden="true" className="h-4 w-4" />
                      )}
                      {isMastered ? "Mastered" : "Mark mastered"}
                    </button>
                    {isGuest && (
                      <span className="text-xs text-body">
                        <Link href="/login" className="font-semibold text-accent-hover underline">
                          Sign in
                        </Link>{" "}
                        to save progress.
                      </span>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {filtered.length > 0 && remaining > 0 && (
        <div className="flex justify-center">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setReveal({ key: filterKey, count: visibleCount + PAGE_SIZE })}
          >
            Show more ({remaining} remaining)
          </Button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  ArrowRight,
  X,
  CheckCircle2,
  Circle,
  Bookmark,
  BookmarkCheck
} from "lucide-react";
import { InterviewQuestion, Technology } from "@/types";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/context/AuthContext";

interface UserProgress {
  status?: string;
  isBookmarked?: boolean;
}

interface InterviewDirectoryProps {
  questions: InterviewQuestion[];
  technologies: Technology[];
}

export function InterviewDirectory({ questions, technologies }: InterviewDirectoryProps) {
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [selectedTech, setSelectedTech] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all"); // all, mastered, learning

  const [userProgressMap, setUserProgressMap] = useState<Record<string, UserProgress>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetch("/api/questions?type=development")
        .then(res => res.json())
        .then(data => {
          if (data.questions) {
            const map: Record<string, UserProgress> = {};
            for (const q of data.questions) {
              map[q.id] = {
                status: q.user_status,
                isBookmarked: q.is_bookmarked
              };
            }
            setUserProgressMap(map);
          }
        })
        .catch(err => console.error(err));
    }
  }, [user]);

  async function handleToggleMastered(qId: string, currentStatus: string) {
    if (!user) {
      alert("Please sign in to save your learning progress.");
      return;
    }
    setUpdatingId(qId);
    const newStatus = currentStatus === "mastered" ? "not_started" : "mastered";

    try {
      const res = await fetch(`/api/questions/${qId}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          scheduleRevision: newStatus === "mastered"
        })
      });
      if (res.ok) {
        setUserProgressMap(prev => ({
          ...prev,
          [qId]: { ...prev[qId], status: newStatus }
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
          [qId]: { ...prev[qId], isBookmarked: data.isBookmarked }
        }));
      }
    } catch (err) {
      console.error(err);
    }
  }

  const topics = useMemo(() => {
    const set = new Set<string>();
    questions.forEach((q) => {
      if (selectedTech === "all" || q.technologySlug === selectedTech) {
        set.add(q.topic);
      }
    });
    return ["all", ...Array.from(set)];
  }, [questions, selectedTech]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchSearch =
        search.trim() === "" ||
        q.title.toLowerCase().includes(search.toLowerCase()) ||
        q.explanation.toLowerCase().includes(search.toLowerCase()) ||
        q.topic.toLowerCase().includes(search.toLowerCase());

      const matchTech = selectedTech === "all" || q.technologySlug === selectedTech;
      const matchDiff =
        selectedDifficulty === "all" ||
        q.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();
      const matchTopic = selectedTopic === "all" || q.topic === selectedTopic;

      const progress = userProgressMap[q.id];
      const isMastered = progress?.status === "mastered" || progress?.status === "solved";

      let matchStatus = true;
      if (selectedStatus === "mastered") matchStatus = isMastered;
      else if (selectedStatus === "learning") matchStatus = !isMastered;

      return matchSearch && matchTech && matchDiff && matchTopic && matchStatus;
    });
  }, [questions, search, selectedTech, selectedDifficulty, selectedTopic, selectedStatus, userProgressMap]);

  const clearFilters = () => {
    setSearch("");
    setSelectedTech("all");
    setSelectedDifficulty("all");
    setSelectedTopic("all");
    setSelectedStatus("all");
  };

  const hasActiveFilters =
    search !== "" ||
    selectedTech !== "all" ||
    selectedDifficulty !== "all" ||
    selectedTopic !== "all" ||
    selectedStatus !== "all";

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <Card padding="none" className="space-y-4 p-4 sm:p-6" role="search" aria-label="Filter interview questions">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-body" />
            <label htmlFor="interview-search" className="sr-only">
              Search interview questions
            </label>
            <input
              id="interview-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search interview questions by title, keyword, or concept..."
              className="w-full rounded-control border border-border bg-surface-secondary/60 py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-body/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            />
          </div>

          {/* Technology Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs text-body font-mono shrink-0 font-medium">Tech:</span>
            <button
              type="button"
              aria-pressed={selectedTech === "all"}
              onClick={() => {
                setSelectedTech("all");
                setSelectedTopic("all");
              }}
              className={`px-3 py-1.5 rounded-control text-xs font-medium shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                selectedTech === "all"
                  ? "bg-accent text-accent-text shadow-sm"
                  : "bg-surface-secondary border border-border text-heading hover:bg-canvas"
              }`}
            >
              All Tech
            </button>
            {technologies.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={selectedTech === t.slug}
                onClick={() => {
                  setSelectedTech(t.slug);
                  setSelectedTopic("all");
                }}
                className={`px-3 py-1.5 rounded-control text-xs font-medium shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selectedTech === t.slug
                    ? "bg-accent text-accent-text shadow-sm"
                    : "bg-surface-secondary border border-border text-heading hover:bg-canvas"
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Filters: Topics & Difficulty */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            {/* Status Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-body font-mono">Status:</span>
              {[
                { id: "all", label: "All" },
                { id: "mastered", label: "Mastered" },
                { id: "learning", label: "To Review" }
              ].map(s => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStatus(s.id)}
                  aria-pressed={selectedStatus === s.id}
                  className={`px-2.5 py-0.5 rounded-control transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selectedStatus === s.id
                      ? "bg-accent text-accent-text font-medium"
                      : "bg-surface text-body border border-border"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Topic Filter */}
            <div className="flex items-center gap-2">
              <label htmlFor="interview-topic" className="text-body font-mono font-medium">Topic:</label>
              <select
                id="interview-topic"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="bg-surface-secondary border border-border rounded-control px-2.5 py-1 text-heading text-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
              >
                {topics.map((top) => (
                  <option key={top} value={top}>
                    {top === "all" ? "All Topics" : top}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-body font-mono font-medium">Difficulty:</span>
              {["all", "Easy", "Medium", "Hard"].map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDifficulty(d)}
                  aria-pressed={selectedDifficulty === d}
                  className={`px-2.5 py-0.5 rounded-control transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selectedDifficulty === d
                      ? "text-accent-hover font-bold bg-surface-secondary border border-border"
                      : "text-body hover:text-heading"
                  }`}
                >
                  {d === "all" ? "All" : d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-body">
              Showing {filteredQuestions.length} of {questions.length} questions
            </span>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-control bg-surface-secondary border border-border text-heading hover:bg-canvas cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Questions Grid */}
      {filteredQuestions.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-10 w-10" />}
          title="No interview questions matched"
          description="Try adjusting your search terms or clearing technology and topic filters."
          action={
            <Button onClick={clearFilters} size="sm">
              Clear all filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredQuestions.map((q) => {
            const userP = userProgressMap[q.id];
            const isMastered = userP?.status === "mastered" || userP?.status === "solved";
            const isBookmarked = userP?.isBookmarked;

            return (
              <article
                key={q.id}
                className={`group relative p-6 rounded-card border transition-shadow motion-reduce:transition-none flex flex-col justify-between space-y-4 bg-surface border-border shadow-card hover:shadow-card-hover hover:border-accent ${
                  isMastered ? "opacity-90" : ""
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-surface-secondary text-accent-hover border border-border">
                        {q.technologySlug}
                      </span>
                      <span className="text-xs font-mono text-body">{q.topic}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <DifficultyBadge difficulty={q.difficulty} />
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(q.id)}
                        className="relative z-10 p-1 text-body hover:text-accent-hover"
                        aria-label={isBookmarked ? `Remove bookmark: ${q.title}` : `Bookmark: ${q.title}`}
                        aria-pressed={Boolean(isBookmarked)}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck aria-hidden="true" className="w-4 h-4 text-accent-hover" />
                        ) : (
                          <Bookmark aria-hidden="true" className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-heading group-hover:text-accent-hover transition">
                    <Link
                      href={`/interview-questions/${q.technologySlug}/${q.slug}`}
                      className="after:absolute after:inset-0 after:content-['']"
                    >
                      {q.title}
                    </Link>
                  </h3>

                  <p className="text-xs text-body line-clamp-3 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>

                <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-body font-mono">
                  <button
                    type="button"
                    onClick={() => handleToggleMastered(q.id, userP?.status || "not_started")}
                    disabled={updatingId === q.id}
                    aria-pressed={isMastered}
                    className="relative z-10 flex items-center gap-1.5 text-xs text-body hover:text-status-success transition"
                  >
                    {isMastered ? (
                      <CheckCircle2 className="w-4 h-4 text-status-success" />
                    ) : (
                      <Circle className="w-4 h-4 text-body" />
                    )}
                    <span>{isMastered ? "Mastered" : "Mark Mastered"}</span>
                  </button>

                  <span aria-hidden="true" className="text-accent-hover group-hover:translate-x-1 transition flex items-center gap-1 font-sans font-medium">
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

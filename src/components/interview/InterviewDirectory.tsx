"use client";

import React, { useState, useEffect, useMemo } from "react";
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
      <div className="p-5 sm:p-6 rounded-2xl border border-border bg-surface space-y-4 shadow-xs">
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
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-secondary border border-border text-sm text-heading placeholder:text-body focus:outline-none focus:border-accent"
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
              className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition cursor-pointer ${
                selectedTech === "all"
                  ? "bg-accent text-white shadow-xs"
                  : "bg-surface-secondary border border-border text-heading hover:bg-border-subtle"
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
                className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition cursor-pointer ${
                  selectedTech === t.slug
                    ? "bg-accent text-white shadow-xs"
                    : "bg-surface-secondary border border-border text-heading hover:bg-border-subtle"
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
            <div className="flex items-center gap-1.5">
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
                  className={`px-2.5 py-0.5 rounded-md transition ${
                    selectedStatus === s.id
                      ? "bg-accent text-white font-medium"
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
                className="bg-surface-secondary border border-border rounded-lg px-2.5 py-1 text-heading text-xs focus:outline-none focus:border-accent"
              >
                {topics.map((top) => (
                  <option key={top} value={top}>
                    {top === "all" ? "All Topics" : top}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-body font-mono font-medium">Difficulty:</span>
              {["all", "Easy", "Medium", "Hard"].map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDifficulty(d)}
                  aria-pressed={selectedDifficulty === d}
                  className={`px-2.5 py-0.5 rounded-md transition cursor-pointer ${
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
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-secondary border border-border text-heading hover:bg-border-subtle cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Questions Grid */}
      {filteredQuestions.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-border bg-surface">
          <BookOpen className="w-10 h-10 text-body mx-auto mb-3 opacity-50" />
          <h3 className="text-base font-semibold text-heading">No interview questions matched</h3>
          <p className="text-xs text-body mt-1 max-w-sm mx-auto">
            Try adjusting your search terms or clearing technology and topic filters.
          </p>
          <button
            onClick={clearFilters}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-accent hover:bg-accent-hover transition cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredQuestions.map((q) => {
            const userP = userProgressMap[q.id];
            const isMastered = userP?.status === "mastered" || userP?.status === "solved";
            const isBookmarked = userP?.isBookmarked;

            return (
              <article
                key={q.id}
                className={`group relative p-6 rounded-2xl border transition flex flex-col justify-between space-y-4 bg-surface border-border hover:border-accent ${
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

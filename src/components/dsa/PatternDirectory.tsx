"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, Layers, ChevronRight, X } from "lucide-react";
import type { Pattern } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

interface PatternDirectoryProps {
  patterns: Pattern[];
  questionCounts: Record<string, number>;
  /** Curated question ids per pattern slug, used to compute progress. */
  questionIdsByPattern: Record<string, string[]>;
}

export function PatternDirectory({ patterns, questionCounts, questionIdsByPattern }: PatternDirectoryProps) {
  const { user } = useAuth();
  // Solved question ids for the signed-in user. Stays null (no progress shown) when signed out or on error.
  const [solvedIds, setSolvedIds] = useState<Set<string> | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/questions?type=dsa")
      .then(res => (res.ok ? res.json() : Promise.reject(new Error("progress request failed"))))
      .then((data: { questions?: { id: string; user_status?: string }[] }) => {
        if (cancelled || !data.questions) return;
        setSolvedIds(
          new Set(
            data.questions
              .filter(q => q.user_status === "solved" || q.user_status === "mastered")
              .map(q => q.id)
          )
        );
      })
      .catch(err => console.error(err));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const showProgress = Boolean(user) && solvedIds !== null;

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");

  const categories = ["all", "Core Patterns", "Data Structure Patterns", "Advanced Techniques"];
  const levelDot: Record<string, string> = {
    Beginner: "bg-status-success",
    Intermediate: "bg-status-warning",
    Advanced: "bg-status-danger",
  };
  const difficulties = ["all", "Beginner", "Intermediate", "Advanced"];

  const filteredPatterns = useMemo(() => {
    return patterns.filter((pat) => {
      const matchesSearch =
        search.trim() === "" ||
        pat.name.toLowerCase().includes(search.toLowerCase()) ||
        pat.description.toLowerCase().includes(search.toLowerCase()) ||
        pat.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));

      const matchesCategory =
        selectedCategory === "all" || pat.category === selectedCategory;

      const matchesDifficulty =
        selectedDifficulty === "all" || pat.difficultyLevel === selectedDifficulty;

      return matchesSearch && matchesCategory && matchesDifficulty;
    });
  }, [patterns, search, selectedCategory, selectedDifficulty]);

  const hasActiveFilters = search !== "" || selectedCategory !== "all" || selectedDifficulty !== "all";

  const groups = categories
    .filter(cat => cat !== "all")
    .map(cat => ({ category: cat, items: filteredPatterns.filter(p => p.category === cat) }))
    .filter(g => g.items.length > 0);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedDifficulty("all");
  };

  return (
    <div className="space-y-6">
      {/* Light filter bar */}
      <div role="search" aria-label="Filter patterns" className="space-y-3 border-b border-border/60 pb-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search patterns"
              placeholder="Search patterns by name or tag"
              className="w-full rounded-control border border-border bg-surface-secondary/60 py-2 pl-9 pr-3 text-sm text-heading placeholder:text-body/80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto" role="group" aria-label="Category">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={`cursor-pointer whitespace-nowrap rounded-control px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selectedCategory === cat
                    ? "bg-accent text-accent-text"
                    : "text-body hover:bg-surface-secondary hover:text-heading"
                }`}
              >
                {cat === "all" ? "All" : cat.replace(" Patterns", "").replace(" Techniques", "")}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-body">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Difficulty">
            <span className="mr-1 font-medium">Level:</span>
            {difficulties.map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                aria-pressed={selectedDifficulty === diff}
                className={`cursor-pointer rounded-control px-2 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selectedDifficulty === diff
                    ? "bg-surface-secondary font-semibold text-accent-hover"
                    : "hover:text-heading"
                }`}
              >
                {diff === "all" ? "All" : diff}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              {filteredPatterns.length} of {patterns.length} patterns
            </span>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-control px-2 py-1 text-heading hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {filteredPatterns.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-10 w-10" />}
          title="No patterns matched your search"
          description="Try adjusting your query or resetting the category and difficulty filters above."
          action={
            <Button onClick={clearFilters} size="sm">
              Clear all filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {groups.map(group => (
            <section key={group.category} aria-labelledby={`group-${group.category.replace(/\s+/g, "-")}`}>
              <div className="mb-3 flex items-baseline justify-between border-b border-border/60 pb-2">
                <h2
                  id={`group-${group.category.replace(/\s+/g, "-")}`}
                  className="text-base font-semibold text-heading"
                >
                  {group.category}
                </h2>
                <span className="text-xs tabular-nums text-body">{group.items.length} patterns</span>
              </div>
              <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
                {group.items.map((pat) => {
                  const count = questionCounts[pat.slug] || 0;
                  const solved = showProgress
                    ? (questionIdsByPattern[pat.slug] || []).filter(id => solvedIds?.has(id)).length
                    : 0;
                  return (
                    <li key={pat.id}>
                      <Link
                        href={`/dsa-patterns/${pat.slug}`}
                        className="group flex h-full flex-col gap-1.5 rounded-card border border-border bg-surface p-3 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold text-heading group-hover:text-accent-hover">
                            {pat.name}
                          </h3>
                          <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-body group-hover:text-accent-hover" />
                        </div>
                        <p className="line-clamp-2 text-xs leading-snug text-body">{pat.description}</p>
                        <div className="mt-auto flex items-center gap-3 pt-1 text-xs tabular-nums text-body">
                          <span>
                            <strong className="text-heading">{count}</strong> problems
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${levelDot[pat.difficultyLevel] ?? "bg-body"}`} />
                            {pat.difficultyLevel}
                          </span>
                        </div>
                        {showProgress && (
                          <div className="flex items-center gap-2">
                            <div
                              role="progressbar"
                              aria-label={`${pat.name} completion`}
                              aria-valuemin={0}
                              aria-valuemax={count}
                              aria-valuenow={solved}
                              className="h-1 flex-1 overflow-hidden rounded-full border border-border/70 bg-surface-secondary"
                            >
                              <div
                                className="h-full bg-accent"
                                style={{ width: `${count ? (solved / count) * 100 : 0}%` }}
                              />
                            </div>
                            <span className="text-[11px] tabular-nums text-body">
                              {solved}/{count}
                            </span>
                          </div>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

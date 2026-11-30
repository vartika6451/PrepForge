"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, Layers, ArrowRight, Filter, X } from "lucide-react";
import type { Pattern } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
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

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedDifficulty("all");
  };

  return (
    <div className="space-y-8">
      {/* Search and Filters Bar */}
      <Card padding="none" className="space-y-4 p-4 sm:p-6" role="search" aria-label="Filter patterns">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-body" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search patterns"
              placeholder="Search patterns by name, tag, or recognition cue..."
              className="w-full rounded-control border border-border bg-surface-secondary/60 py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-body/80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs text-body tabular-nums flex items-center gap-1 shrink-0 font-medium">
              <Filter className="w-3.5 h-3.5 text-accent-hover" /> Category:
            </span>
            <div className="flex gap-1.5 shrink-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={selectedCategory === cat}
                  className={`cursor-pointer rounded-control px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selectedCategory === cat
                      ? "bg-accent text-accent-text shadow-sm"
                      : "border border-border bg-surface-secondary text-heading hover:bg-canvas"
                  }`}
                >
                  {cat === "all" ? "All" : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Secondary Filter: Difficulty & Clear button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60 text-xs text-body">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums text-body font-medium">Difficulty:</span>
            {difficulties.map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                aria-pressed={selectedDifficulty === diff}
                className={`cursor-pointer rounded-control px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selectedDifficulty === diff
                    ? "text-accent-hover font-bold bg-surface-secondary border border-border"
                    : "text-body hover:text-heading"
                }`}
              >
                {diff === "all" ? "All Levels" : diff}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="tabular-nums text-body">
              Showing {filteredPatterns.length} of {patterns.length} patterns
            </span>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-control border border-border bg-surface-secondary px-2.5 py-1 text-heading hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Grid of Patterns */}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPatterns.map((pat) => {
            const count = questionCounts[pat.slug] || 0;
            const solved = showProgress
              ? (questionIdsByPattern[pat.slug] || []).filter(id => solvedIds?.has(id)).length
              : 0;
            return (
              <Link
                key={pat.id}
                href={`/dsa-patterns/${pat.slug}`}
                className="group block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Card interactive padding="lg" className="flex h-full flex-col justify-between">
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs tabular-nums text-body">
                      Pattern #{String(pat.sortOrder).padStart(2, "0")}
                    </span>
                    <DifficultyBadge difficulty={pat.difficultyLevel} />
                  </div>

                  {/* Title & Category */}
                  <div>
                    <h3 className="text-lg font-bold text-heading group-hover:text-accent-hover transition">
                      {pat.name}
                    </h3>
                    <Badge tone="accent" className="mt-1.5">
                      {pat.category}
                    </Badge>
                  </div>

                  {/* Description - Darkened and readable */}
                  <p className="text-xs text-body leading-relaxed line-clamp-3">
                    {pat.description}
                  </p>
                </div>

                {showProgress && (
                  <div className="mt-5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] tabular-nums text-body">
                      <span>Progress</span>
                      <span>
                        {solved}/{count} completed
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${pat.name} completion`}
                      aria-valuemin={0}
                      aria-valuemax={count}
                      aria-valuenow={solved}
                      className="h-1.5 rounded-full bg-surface-secondary border border-border/70 overflow-hidden"
                    >
                      <div
                        className="h-full bg-accent"
                        style={{ width: `${count ? (solved / count) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Card Footer */}
                <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="tabular-nums text-body">
                    <strong className="text-heading">{count}</strong> Curated Problems
                  </span>
                  <span className="text-accent-hover font-semibold group-hover:translate-x-1 transition flex items-center gap-1">
                    Deep Dive <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

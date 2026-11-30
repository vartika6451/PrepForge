"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, Layers, ArrowRight, Filter, X } from "lucide-react";
import type { Pattern } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";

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
      <div className="p-4 sm:p-6 rounded-2xl border border-[#99958E] bg-[#CFCCC6] space-y-4 shadow-xs">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#383431]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search patterns"
              placeholder="Search patterns by name, tag, or recognition cue..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#BBB7B0]/60 border border-[#99958E] text-sm text-[#272624] placeholder:text-[#5A5652] focus:outline-none focus:border-[#A34823]"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs text-[#383431] font-mono flex items-center gap-1 shrink-0 font-medium">
              <Filter className="w-3.5 h-3.5 text-accent-hover" /> Category:
            </span>
            <div className="flex gap-1.5 shrink-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#A34823] text-white shadow-xs"
                      : "bg-[#BBB7B0] border border-[#99958E] text-[#272624] hover:bg-[#AAA7A3]"
                  }`}
                >
                  {cat === "all" ? "All" : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Secondary Filter: Difficulty & Clear button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#99958E]/60 text-xs text-[#383431]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[#383431] font-medium">Difficulty:</span>
            {difficulties.map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  selectedDifficulty === diff
                    ? "text-accent-hover font-bold bg-[#BBB7B0] border border-[#99958E]"
                    : "text-[#383431] hover:text-[#272624]"
                }`}
              >
                {diff === "all" ? "All Levels" : diff}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[#383431]">
              Showing {filteredPatterns.length} of {patterns.length} patterns
            </span>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#BBB7B0] border border-[#99958E] text-[#272624] hover:bg-[#AAA7A3] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid of Patterns */}
      {filteredPatterns.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-[#99958E] bg-[#CFCCC6]">
          <Layers className="w-10 h-10 text-[#383431] mx-auto mb-3 opacity-50" />
          <h3 className="text-base font-semibold text-[#272624]">No patterns matched your search</h3>
          <p className="text-xs text-[#383431] mt-1 max-w-sm mx-auto">
            Try adjusting your query or resetting the category and difficulty filters above.
          </p>
          <button
            onClick={clearFilters}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#A34823] hover:bg-[#8F3D1C] transition cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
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
                className="group p-6 rounded-2xl border border-[#99958E] bg-[#CFCCC6] hover:bg-[#BBB7B0] transition flex flex-col justify-between shadow-xs"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#383431]">
                      Pattern #{String(pat.sortOrder).padStart(2, "0")}
                    </span>
                    <DifficultyBadge difficulty={pat.difficultyLevel} />
                  </div>

                  {/* Title & Category */}
                  <div>
                    <h3 className="text-lg font-bold text-[#272624] group-hover:text-accent-hover transition">
                      {pat.name}
                    </h3>
                    <span className="text-[11px] font-mono text-accent-hover font-semibold uppercase tracking-wider">
                      {pat.category}
                    </span>
                  </div>

                  {/* Description - Darkened and readable */}
                  <p className="text-xs text-[#383431] leading-relaxed line-clamp-3">
                    {pat.description}
                  </p>
                </div>

                {showProgress && (
                  <div className="mt-5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#383431]">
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
                      className="h-1.5 rounded-full bg-[#BBB7B0] border border-[#99958E]/70 overflow-hidden"
                    >
                      <div
                        className="h-full bg-[#A34823]"
                        style={{ width: `${count ? (solved / count) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Card Footer */}
                <div className="mt-6 pt-4 border-t border-[#99958E]/60 flex items-center justify-between text-xs">
                  <span className="font-mono text-[#383431]">
                    <strong className="text-[#272624]">{count}</strong> Curated Problems
                  </span>
                  <span className="text-accent-hover font-semibold group-hover:translate-x-1 transition flex items-center gap-1">
                    Deep Dive <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

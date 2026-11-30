"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Compass, ArrowRight, X } from "lucide-react";
import { Project } from "@/types";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

interface ProjectDirectoryProps {
  projects: Project[];
}

export function ProjectDirectory({ projects }: ProjectDirectoryProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");

  const categories = [
    "all",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Full Stack",
    "AI Applications"
  ];

  const difficulties = ["all", "Beginner", "Intermediate", "Advanced"];

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchSearch =
        search.trim() === "" ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        p.problemSolved.toLowerCase().includes(search.toLowerCase()) ||
        p.skillsLearned.some((s) => s.toLowerCase().includes(search.toLowerCase()));

      const matchCategory =
        selectedCategory === "all" ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchDiff =
        selectedDifficulty === "all" ||
        p.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();

      return matchSearch && matchCategory && matchDiff;
    });
  }, [projects, search, selectedCategory, selectedDifficulty]);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedDifficulty("all");
  };

  const hasActiveFilters =
    search !== "" || selectedCategory !== "all" || selectedDifficulty !== "all";

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <Card padding="none" className="space-y-4 p-4 sm:p-6" role="search" aria-label="Filter projects">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-body" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search projects"
              placeholder="Search projects by title, problem solved, or skill learned..."
              className="w-full rounded-control border border-border bg-surface-secondary/60 py-2.5 pl-10 pr-4 text-sm text-heading placeholder:text-body/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            />
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs text-body font-mono shrink-0">Track:</span>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                aria-pressed={selectedCategory === c}
                className={`shrink-0 cursor-pointer rounded-control px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selectedCategory === c
                    ? "bg-accent text-accent-text shadow-sm"
                    : "border border-border bg-surface-secondary text-heading hover:bg-canvas"
                }`}
              >
                {c === "all" ? "All Categories" : c}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary: Difficulty & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border text-xs text-body">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-body">Difficulty:</span>
            {difficulties.map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                aria-pressed={selectedDifficulty === diff}
                className={`cursor-pointer rounded-control px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  selectedDifficulty === diff
                    ? "text-accent-hover font-semibold bg-accent-muted/40 border border-accent/30"
                    : "text-body hover:text-heading"
                }`}
              >
                {diff === "all" ? "All Levels" : diff}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-body">
              Showing {filteredProjects.length} of {projects.length} blueprints
            </span>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-control border border-border bg-surface-secondary px-2.5 py-1 text-heading transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Grid of Projects */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-10 w-10" />}
          title="No project blueprints matched"
          description="Try adjusting your search terms or clearing category and difficulty filters."
          action={
            <Button onClick={clearFilters} size="sm">
              Clear all filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((proj) => (
            <Link
              key={proj.id}
              href={`/projects/${proj.slug}`}
              className="group block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Card interactive padding="lg" className="flex h-full flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge tone="accent">{proj.category}</Badge>
                  <DifficultyBadge difficulty={proj.difficulty} />
                </div>

                <h3 className="text-lg font-bold text-heading group-hover:text-accent-hover transition">
                  {proj.title}
                </h3>

                <p className="text-xs text-body leading-relaxed line-clamp-3">
                  {proj.description}
                </p>

                {/* Tech Badges */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {proj.technologySlugs.map((t) => (
                    <Badge key={t} className="font-mono text-[10px]">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-body">
                <span className="font-mono">{proj.milestones.length} Phased Milestones</span>
                <span className="text-accent-hover group-hover:translate-x-1 transition flex items-center gap-1 font-semibold">
                  View Spec <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

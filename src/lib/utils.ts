import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDifficultyColor(difficulty: "Easy" | "Medium" | "Hard" | string) {
  switch (difficulty.toLowerCase()) {
    case "easy":
      return "text-heading bg-surface-secondary border-border";
    case "medium":
      return "text-heading bg-surface-secondary border-border";
    case "hard":
      return "text-accent bg-accent-muted/50 border-accent/40 font-semibold";
    default:
      return "text-heading bg-surface-secondary border-border";
  }
}

export function formatPlatformBadge(platform: string) {
  switch (platform.toLowerCase()) {
    case "leetcode":
      return "text-heading bg-surface-secondary border-border";
    case "hackerrank":
      return "text-heading bg-surface-secondary border-border";
    case "codeforces":
      return "text-heading bg-surface-secondary border-border";
    case "interviewbit":
      return "text-heading bg-surface-secondary border-border";
    default:
      return "text-heading bg-surface-secondary border-border";
  }
}

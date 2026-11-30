"use client";

import React from "react";
import { Lightbulb, Eye } from "lucide-react";

interface ProgressiveHintsProps {
  hints: string[];
  revealedHints: number[];
  onRevealHint: (index: number) => void;
}

export function ProgressiveHints({
  hints,
  revealedHints,
  onRevealHint,
}: ProgressiveHintsProps) {
  if (!hints || hints.length === 0) return null;

  return (
    <section aria-labelledby="hints-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] tabular-nums uppercase tracking-wider text-accent-hover font-semibold">
          <Lightbulb className="w-3.5 h-3.5 text-accent-hover" />
          <span id="hints-heading">Progressive Hints</span>
        </div>
        <span className="text-[11px] tabular-nums text-body">
          {revealedHints.length} of {hints.length} revealed
        </span>
      </div>

      <div className="space-y-2">
        {hints.map((hint, idx) => {
          const isRevealed = revealedHints.includes(idx);
          const isPreviousRevealed = idx === 0 || revealedHints.includes(idx - 1);

          return (
            <div
              key={idx}
              className={`rounded-xl border transition overflow-hidden ${
                isRevealed
                  ? "border-border bg-surface shadow-xs"
                  : "border-border bg-surface/60"
              }`}
            >
              {isRevealed ? (
                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs tabular-nums font-semibold text-accent-hover">
                    <span className="w-4 h-4 rounded-full bg-surface-secondary text-accent-hover text-[10px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span>Hint #{idx + 1}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-heading leading-relaxed pl-6">
                    {hint}
                  </p>
                </div>
              ) : (
                <div className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-body tabular-nums">
                    <span className="w-4 h-4 rounded-full bg-surface-secondary text-body text-[10px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span>Hint #{idx + 1}</span>
                  </div>

                  <button
                    onClick={() => onRevealHint(idx)}
                    type="button"
                    disabled={!isPreviousRevealed}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                      isPreviousRevealed
                        ? "bg-accent hover:bg-accent-hover text-white"
                        : "opacity-40 cursor-not-allowed bg-surface-secondary text-body"
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    <span>Reveal Hint #{idx + 1}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

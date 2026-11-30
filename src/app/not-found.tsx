import React from "react";
import Link from "next/link";
import { Flame, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-3xl border border-border bg-surface glow-subtle">
        <div className="w-14 h-14 rounded-2xl bg-accent-muted border border-border text-accent-hover flex items-center justify-center mx-auto">
          <Flame className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase text-accent-hover">404 Error</span>
          <h1 className="text-2xl font-bold text-heading">Page or Resource Not Found</h1>
          <p className="text-sm text-body leading-relaxed">
            The DSA pattern, technology guide, interview question, or project you requested could not be located in PrepForge.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-accent-text bg-accent hover:bg-accent-hover transition flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Return to Home</span>
          </Link>
          <Link
            href="/dsa-patterns"
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-heading bg-surface-secondary hover:bg-border-subtle border border-border transition"
          >
            Browse Patterns
          </Link>
        </div>
      </div>
    </div>
  );
}

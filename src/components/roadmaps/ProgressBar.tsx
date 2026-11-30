import React from "react";

interface ProgressBarProps {
  value: number;
  label: string;
  className?: string;
}

/** Horizontal progress meter. value is a percentage from 0 to 100. */
export function ProgressBar({ value, label, className = "" }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={`h-2 w-full overflow-hidden rounded-full bg-surface-secondary ${className}`}
    >
      <div
        className="h-full rounded-full bg-accent transition-[width] motion-reduce:transition-none"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

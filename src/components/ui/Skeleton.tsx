import React from "react";

interface SkeletonProps {
  className?: string;
}

/** Decorative placeholder block. Pair with a labelled live region on the parent. */
export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-surface-secondary ${className}`}
    />
  );
}

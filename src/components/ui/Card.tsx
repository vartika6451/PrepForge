import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Adds hover elevation for cards that act as links or buttons. */
  interactive?: boolean;
  padding?: "none" | "md" | "lg";
}

const PADDING = { none: "", md: "p-5", lg: "p-6 sm:p-8" } as const;

/** Surface panel with border and soft shadow. */
export function Card({
  interactive = false,
  padding = "md",
  className = "",
  children,
  ...rest
}: CardProps) {
  const hover = interactive
    ? "transition-shadow motion-reduce:transition-none hover:shadow-card-hover hover:border-accent/50"
    : "";
  return (
    <div
      className={`rounded-card border border-border bg-surface shadow-card ${PADDING[padding]} ${hover} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

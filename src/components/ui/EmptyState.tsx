import React from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/** Placeholder for lists or panels with nothing to show. */
export function EmptyState({ title, description, icon, action, className = "" }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-surface/60 p-10 text-center ${className}`}
    >
      {icon && (
        <div className="text-accent-hover" aria-hidden="true">
          {icon}
        </div>
      )}
      <h2 className="text-lg font-semibold text-heading">{title}</h2>
      {description && <p className="max-w-md text-sm text-body">{description}</p>}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

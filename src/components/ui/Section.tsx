import React from "react";

interface SectionProps {
  title?: string;
  description?: string;
  /** Right-aligned element on the heading row, typically a link. */
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** Page section with optional heading row. */
export function Section({ title, description, action, children, className = "" }: SectionProps) {
  return (
    <section className={`space-y-6 ${className}`}>
      {(title || action) && (
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            {title && <h2 className="text-xl font-bold text-heading sm:text-2xl">{title}</h2>}
            {description && <p className="max-w-2xl text-sm text-body">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

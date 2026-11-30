import React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Small uppercase label above the title. */
  eyebrow?: string;
  /** Right-aligned actions such as buttons. */
  actions?: React.ReactNode;
  className?: string;
}

/** Page title block used at the top of every route. */
export function PageHeader({ title, description, eyebrow, actions, className = "" }: PageHeaderProps) {
  return (
    <header
      className={`flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="max-w-2xl space-y-2">
        {eyebrow && (
          <p className="tabular-nums text-xs font-semibold uppercase tracking-wider text-accent-hover">{eyebrow}</p>
        )}
        <h1 className="text-title font-bold text-heading">{title}</h1>
        {description && <p className="text-base text-body">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

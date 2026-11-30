import React from "react";

interface StateMessageProps {
  title: string;
  description?: string;
  tone?: "error" | "empty";
  action?: React.ReactNode;
  className?: string;
}

/** Shared error and empty state panel. Errors are announced via role="alert". */
export function StateMessage({
  title,
  description,
  tone = "empty",
  action,
  className = "",
}: StateMessageProps) {
  const titleColour = tone === "error" ? "text-status-danger" : "text-heading";
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-card border border-border bg-surface p-8 text-center space-y-3 ${className}`}
    >
      <h2 className={`text-lg font-bold ${titleColour}`}>{title}</h2>
      {description && <p className="text-sm text-body leading-relaxed">{description}</p>}
      {action && <div className="pt-2 flex justify-center gap-3">{action}</div>}
    </div>
  );
}

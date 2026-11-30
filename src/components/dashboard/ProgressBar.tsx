interface ProgressBarProps {
  percent: number;
  label: string;
}

/** Accessible horizontal meter. `label` names what is measured for screen readers. */
export function ProgressBar({ percent, label }: ProgressBarProps) {
  const value = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-2 w-full overflow-hidden rounded-full bg-surface-secondary border border-border"
    >
      <div className="h-full bg-accent transition-all duration-300" style={{ width: `${value}%` }} />
    </div>
  );
}

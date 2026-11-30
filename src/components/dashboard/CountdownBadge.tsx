interface CountdownBadgeProps {
  days: number | null;
}

/** Days until profiles.target_date. Renders nothing when the profile has no target date. */
export function CountdownBadge({ days }: CountdownBadgeProps) {
  if (days === null) return null;
  const label = days < 0 ? "Interview date passed" : days === 0 ? "Interview is today" : "Interview in";
  return (
    <div className="px-3.5 py-2 rounded-xl border border-border bg-surface-secondary text-center">
      <div className="text-[10px] uppercase tabular-nums tracking-wider text-accent-hover">{label}</div>
      {days > 0 && (
        <div className="text-lg font-black text-heading tabular-nums">
          {days} {days === 1 ? "day" : "days"}
        </div>
      )}
    </div>
  );
}

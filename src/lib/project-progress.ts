export type ProjectStatus = "saved" | "in_progress" | "completed";

/** Percentage (0-100, rounded) of a project's milestones that are done. Ids not in the project are ignored. */
export function getMilestonePercent(milestoneIds: readonly string[], completedIds: readonly string[]): number {
  if (milestoneIds.length === 0) return 0;
  const done = new Set(completedIds);
  const count = milestoneIds.filter(id => done.has(id)).length;
  return Math.round((count / milestoneIds.length) * 100);
}

/**
 * Status after a milestone toggle. Completing every milestone completes the project;
 * unchecking one reopens it; checking any milestone starts a saved project.
 */
export function getStatusAfterMilestoneChange(
  current: ProjectStatus | null,
  completedCount: number,
  totalCount: number
): ProjectStatus {
  if (totalCount > 0 && completedCount >= totalCount) return "completed";
  if (completedCount > 0) return "in_progress";
  return current === "saved" || current === null ? "saved" : "in_progress";
}

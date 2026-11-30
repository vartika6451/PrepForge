/** Task categories accepted by the API and the tasks.category CHECK constraint. */
export const TASK_CATEGORIES = [
  "dsa",
  "development",
  "core_cs",
  "sql",
  "system_design",
  "interview",
  "project",
  "mock_interview",
  "learning",
  "custom"
] as const;

export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export const TASK_CATEGORY_LABELS: Record<TaskCategory, string> = {
  dsa: "DSA",
  development: "Development",
  core_cs: "Core CS",
  sql: "SQL",
  system_design: "System Design",
  interview: "Interview Prep",
  project: "Project",
  mock_interview: "Mock Interview",
  learning: "Learning",
  custom: "Custom"
};

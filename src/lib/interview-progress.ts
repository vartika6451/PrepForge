export interface InterviewQuestionState {
  status: string;
  isBookmarked: boolean;
  revisedCount: number;
  lastRevisedAt: string | null;
}

export type InterviewStateMap = Record<string, InterviewQuestionState>;

export type InterviewViewFilter = "all" | "unrevised" | "revised" | "bookmarked";

export interface InterviewFilterInput {
  search: string;
  category: string;
  difficulty: string;
  view: InterviewViewFilter;
}

export interface FilterableQuestion {
  id: string;
  title: string;
  topic: string;
  explanation: string;
  difficulty: string;
  technologySlug: string;
}

export interface CategoryProgress {
  total: number;
  revised: number;
  percent: number;
}

/** Revised means the user marked the question revised at least once. */
export function isRevised(state: InterviewQuestionState | undefined): boolean {
  return (state?.revisedCount ?? 0) > 0;
}

/**
 * Filters questions by search text, category, difficulty and the personal view.
 * `categoryOf` maps a question's technologySlug to its category slug.
 */
export function filterInterviewQuestions<T extends FilterableQuestion>(
  questions: T[],
  filter: InterviewFilterInput,
  states: InterviewStateMap,
  categoryOf: (technologySlug: string) => string
): T[] {
  const needle = filter.search.trim().toLowerCase();
  return questions.filter(q => {
    if (needle) {
      const haystack = `${q.title} ${q.topic} ${q.explanation}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    if (filter.category !== "all" && categoryOf(q.technologySlug) !== filter.category) return false;
    if (filter.difficulty !== "all" && q.difficulty.toLowerCase() !== filter.difficulty.toLowerCase()) {
      return false;
    }
    const state = states[q.id];
    if (filter.view === "unrevised") return !isRevised(state);
    if (filter.view === "revised") return isRevised(state);
    if (filter.view === "bookmarked") return Boolean(state?.isBookmarked);
    return true;
  });
}

/** Revised-question progress per category slug. */
export function getCategoryProgress(
  questions: FilterableQuestion[],
  states: InterviewStateMap,
  categoryOf: (technologySlug: string) => string
): Record<string, CategoryProgress> {
  const result: Record<string, CategoryProgress> = {};
  for (const q of questions) {
    const key = categoryOf(q.technologySlug);
    const entry = (result[key] ??= { total: 0, revised: 0, percent: 0 });
    entry.total += 1;
    if (isRevised(states[q.id])) entry.revised += 1;
  }
  for (const entry of Object.values(result)) {
    entry.percent = entry.total === 0 ? 0 : Math.round((entry.revised / entry.total) * 100);
  }
  return result;
}

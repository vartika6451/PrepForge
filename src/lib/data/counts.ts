/**
 * Number of distinct questions. A question tagged with several patterns appears once.
 * Summing per-pattern counts double-counts those questions, so always use this for totals.
 */
export function countUniqueQuestions(questions: readonly { id: string }[]): number {
  return new Set(questions.map(q => q.id)).size;
}

import { z } from "zod";
import { INTERVIEW_QUESTIONS } from "@/data/interview-questions";

const INTERVIEW_QUESTION_IDS = new Set(INTERVIEW_QUESTIONS.map(q => q.id));

/** Body for POST /api/interview-questions/progress. The id must exist in the interview catalogue. */
export const interviewRevisedSchema = z.object({
  questionId: z
    .string()
    .min(1)
    .max(100)
    .refine(id => INTERVIEW_QUESTION_IDS.has(id), "Unknown interview question")
});

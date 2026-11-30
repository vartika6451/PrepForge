import { z } from "zod";
import { TASK_CATEGORIES } from "@/lib/task-categories";
import { REPEAT_DAYS } from "@/lib/recurrence";

export { TASK_CATEGORIES };
export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"] as const;

/** Calendar date in YYYY-MM-DD form that is also a real date (rejects 2026-02-31). */
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine(value => {
    const [y, m, d] = value.split("-").map(Number);
    const date = new Date(Date.UTC(y!, m! - 1, d!));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m! - 1 && date.getUTCDate() === d;
  }, "Date is not a valid calendar date");

export const uuidSchema = z.string().uuid("Invalid id");

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(255),
  description: z.string().max(2000).optional(),
  category: z.enum(TASK_CATEGORIES),
  priority: z.enum(TASK_PRIORITIES).default("medium"),
  estimatedMinutes: z.number().int().min(5).max(480).default(45),
  dueDate: isoDateSchema,
  repeatDays: z.array(z.enum(REPEAT_DAYS)).max(7).optional(),
  relatedQuestionId: z.string().max(100).optional()
});

export const updateTaskSchema = z
  .object({
    isCompleted: z.boolean().optional(),
    actualMinutes: z.number().int().min(0).max(1440).optional(),
    notes: z.string().max(2000).optional(),
    title: z.string().trim().min(2).max(255).optional(),
    description: z.string().max(2000).optional(),
    category: z.enum(TASK_CATEGORIES).optional(),
    /** Weekdays the task repeats on. An empty array or null clears recurrence. */
    repeatDays: z.array(z.enum(REPEAT_DAYS)).max(7).nullable().optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    estimatedMinutes: z.number().int().min(5).max(480).optional(),
    dueDate: isoDateSchema.optional()
  })
  .strict();

/** Body for POST /api/tasks/[id]/occurrence: set one occurrence of a recurring task done or pending. */
export const occurrenceSchema = z.object({
  date: isoDateSchema,
  isCompleted: z.boolean()
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

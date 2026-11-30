import { z } from "zod";
import { PROJECTS, isProjectMilestone } from "@/data/projects";

const projectIdSchema = z
  .string()
  .min(1)
  .max(100)
  .refine(id => PROJECTS.some(p => p.id === id), "Unknown project");

export const PROJECT_STATUSES = ["saved", "in_progress", "completed"] as const;

/** Body for PUT /api/projects/progress. At least one of status or notes is required. */
export const projectProgressUpdateSchema = z
  .object({
    projectId: projectIdSchema,
    status: z.enum(PROJECT_STATUSES).optional(),
    notes: z.string().max(5000).optional()
  })
  .refine(value => value.status !== undefined || value.notes !== undefined, "Provide a status or notes");

/** Body for DELETE /api/projects/progress. */
export const projectProgressDeleteSchema = z.object({ projectId: projectIdSchema });

export const projectProgressQuerySchema = z.object({
  projectId: z.string().min(1).max(100).optional()
});

/** Body for PUT /api/projects/milestones. */
export const projectMilestoneSchema = z
  .object({
    projectId: projectIdSchema,
    milestoneId: z.string().min(1).max(100),
    completed: z.boolean()
  })
  .refine(value => {
    const project = PROJECTS.find(p => p.id === value.projectId);
    return project !== undefined && isProjectMilestone(project.slug, value.milestoneId);
  }, "Unknown milestone");

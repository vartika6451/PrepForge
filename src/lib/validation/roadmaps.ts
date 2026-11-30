import { z } from "zod";
import { isDevRoadmapTopic } from "@/data/dev-roadmaps";

/** Body for POST and DELETE /api/roadmaps/progress. Ids must exist in the roadmap catalogue. */
export const roadmapProgressSchema = z
  .object({
    roadmapId: z.string().min(1).max(100),
    topicId: z.string().min(1).max(100)
  })
  .refine(value => isDevRoadmapTopic(value.roadmapId, value.topicId), "Unknown roadmap topic");

export const roadmapProgressQuerySchema = z.object({
  roadmapId: z.string().min(1).max(100).optional()
});

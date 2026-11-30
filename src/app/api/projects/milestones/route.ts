import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { PROJECTS } from "@/data/projects";
import { getStatusAfterMilestoneChange, type ProjectStatus } from "@/lib/project-progress";
import { projectMilestoneSchema } from "@/lib/validation/projects";

/** Check or uncheck a milestone. Starts the project if needed and keeps its status in step with the checks. */
export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = projectMilestoneSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
    }

    const { projectId, milestoneId, completed } = parsed.data;
    const project = PROJECTS.find(p => p.id === projectId);
    if (!project) {
      return NextResponse.json({ error: "Unknown project" }, { status: 400 });
    }
    const totalCount = project.milestones.length;

    const result = await withTransaction(async client => {
      // Lock the progress row (creating it if absent) so concurrent toggles compute the status consistently.
      // Unchecking never starts tracking: it creates no row for an untracked project.
      if (completed) {
        await client.query(
          `INSERT INTO user_project_progress (user_id, project_id, status)
           VALUES ($1, $2, 'saved') ON CONFLICT (user_id, project_id) DO NOTHING`,
          [user.id, projectId]
        );
      }
      const current = await client.query<{ status: ProjectStatus }>(
        "SELECT status FROM user_project_progress WHERE user_id = $1 AND project_id = $2 FOR UPDATE",
        [user.id, projectId]
      );

      if (completed) {
        await client.query(
          `INSERT INTO user_project_milestones (user_id, project_id, milestone_id)
           VALUES ($1, $2, $3) ON CONFLICT (user_id, project_id, milestone_id) DO NOTHING`,
          [user.id, projectId, milestoneId]
        );
      } else {
        await client.query(
          "DELETE FROM user_project_milestones WHERE user_id = $1 AND project_id = $2 AND milestone_id = $3",
          [user.id, projectId, milestoneId]
        );
      }

      const done = await client.query<{ milestone_id: string }>(
        "SELECT milestone_id FROM user_project_milestones WHERE user_id = $1 AND project_id = $2",
        [user.id, projectId]
      );
      const milestoneIds = done.rows.map(r => r.milestone_id);
      const status = getStatusAfterMilestoneChange(current.rows[0]?.status ?? null, milestoneIds.length, totalCount);

      await client.query(
        `UPDATE user_project_progress SET
           status = $3::text,
           started_at = CASE WHEN $3::text IN ('in_progress', 'completed') THEN COALESCE(started_at, NOW()) ELSE started_at END,
           completed_at = CASE WHEN $3::text = 'completed' THEN COALESCE(completed_at, NOW()) ELSE NULL END,
           updated_at = NOW()
         WHERE user_id = $1 AND project_id = $2`,
        [user.id, projectId, status]
      );
      return { status, milestoneIds };
    });

    return NextResponse.json({ projectId, ...result });
  } catch (error) {
    console.error("PUT Project Milestone Error:", error);
    return NextResponse.json({ error: "Failed to save milestone." }, { status: 500 });
  }
}

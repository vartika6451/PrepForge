import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import {
  projectProgressDeleteSchema,
  projectProgressQuerySchema,
  projectProgressUpdateSchema
} from "@/lib/validation/projects";

interface ProgressRow {
  project_id: string;
  status: string;
  notes: string | null;
  started_at: string | null;
  completed_at: string | null;
  updated_at: string;
}

interface MilestoneRow {
  project_id: string;
  milestone_id: string;
}

/** The signed-in user's tracked projects with completed milestone ids. Optional ?projectId= filter. */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = projectProgressQuerySchema.safeParse({
      projectId: req.nextUrl.searchParams.get("projectId") ?? undefined
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid project id" }, { status: 400 });
    }

    const { projectId } = parsed.data;
    const progressParams = projectId ? [user.id, projectId] : [user.id];
    const filter = projectId ? " AND project_id = $2" : "";
    const [progress, milestones] = await Promise.all([
      query<ProgressRow>(
        `SELECT project_id, status, notes, started_at, completed_at, updated_at
         FROM user_project_progress WHERE user_id = $1${filter} ORDER BY updated_at DESC`,
        progressParams
      ),
      query<MilestoneRow>(
        `SELECT project_id, milestone_id FROM user_project_milestones WHERE user_id = $1${filter}`,
        progressParams
      )
    ]);

    const projects = progress.rows.map(row => ({
      projectId: row.project_id,
      status: row.status,
      notes: row.notes ?? "",
      startedAt: row.started_at,
      completedAt: row.completed_at,
      updatedAt: row.updated_at,
      milestoneIds: milestones.rows.filter(m => m.project_id === row.project_id).map(m => m.milestone_id)
    }));
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("GET Project Progress Error:", error);
    return NextResponse.json({ error: "Failed to load project progress." }, { status: 500 });
  }
}

/** Save a project, change its status or update personal notes. Creates the row on first use. */
export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = projectProgressUpdateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
    }

    const { projectId, status, notes } = parsed.data;
    const result = await query<ProgressRow>(
      `INSERT INTO user_project_progress (user_id, project_id, status, notes, started_at, completed_at)
       VALUES (
         $1, $2, COALESCE($3::text, 'saved'), $4::text,
         CASE WHEN $3::text IN ('in_progress', 'completed') THEN NOW() END,
         CASE WHEN $3::text = 'completed' THEN NOW() END
       )
       ON CONFLICT (user_id, project_id) DO UPDATE SET
         status = COALESCE($3::text, user_project_progress.status),
         notes = COALESCE($4::text, user_project_progress.notes),
         started_at = CASE
           WHEN $3::text IN ('in_progress', 'completed') THEN COALESCE(user_project_progress.started_at, NOW())
           ELSE user_project_progress.started_at END,
         completed_at = CASE
           WHEN $3::text = 'completed' THEN COALESCE(user_project_progress.completed_at, NOW())
           WHEN $3::text IS NOT NULL THEN NULL
           ELSE user_project_progress.completed_at END,
         updated_at = NOW()
       RETURNING project_id, status, notes, started_at, completed_at, updated_at`,
      [user.id, projectId, status ?? null, notes ?? null]
    );
    const row = result.rows[0];
    return NextResponse.json({
      projectId: row.project_id,
      status: row.status,
      notes: row.notes ?? "",
      startedAt: row.started_at,
      completedAt: row.completed_at
    });
  } catch (error) {
    console.error("PUT Project Progress Error:", error);
    return NextResponse.json({ error: "Failed to save project progress." }, { status: 500 });
  }
}

/** Stop tracking a project. Removes its status, notes and milestone checks for this user. */
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = projectProgressDeleteSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
    }

    const { projectId } = parsed.data;
    await withTransaction(async client => {
      await client.query("DELETE FROM user_project_milestones WHERE user_id = $1 AND project_id = $2", [user.id, projectId]);
      await client.query("DELETE FROM user_project_progress WHERE user_id = $1 AND project_id = $2", [user.id, projectId]);
    });
    return NextResponse.json({ projectId, removed: true });
  } catch (error) {
    console.error("DELETE Project Progress Error:", error);
    return NextResponse.json({ error: "Failed to remove project progress." }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { roadmapProgressQuerySchema, roadmapProgressSchema } from "@/lib/validation/roadmaps";

interface ProgressRow {
  roadmap_id: string;
  topic_id: string;
}

/** Completed topic ids for the signed-in user, grouped by roadmap id. Optional ?roadmapId= filter. */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = roadmapProgressQuerySchema.safeParse({
      roadmapId: req.nextUrl.searchParams.get("roadmapId") ?? undefined
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid roadmap id" }, { status: 400 });
    }

    const { roadmapId } = parsed.data;
    const result = roadmapId
      ? await query<ProgressRow>(
          "SELECT roadmap_id, topic_id FROM user_roadmap_progress WHERE user_id = $1 AND roadmap_id = $2",
          [user.id, roadmapId]
        )
      : await query<ProgressRow>(
          "SELECT roadmap_id, topic_id FROM user_roadmap_progress WHERE user_id = $1",
          [user.id]
        );

    const progress: Record<string, string[]> = {};
    for (const row of result.rows) {
      (progress[row.roadmap_id] ??= []).push(row.topic_id);
    }
    return NextResponse.json({ progress });
  } catch (error) {
    console.error("GET Roadmap Progress Error:", error);
    return NextResponse.json({ error: "Failed to load roadmap progress." }, { status: 500 });
  }
}

/** Mark a topic complete. Idempotent. */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = roadmapProgressSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
    }

    const { roadmapId, topicId } = parsed.data;
    await query(
      `INSERT INTO user_roadmap_progress (user_id, roadmap_id, topic_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, roadmap_id, topic_id) DO NOTHING`,
      [user.id, roadmapId, topicId]
    );
    return NextResponse.json({ roadmapId, topicId, completed: true });
  } catch (error) {
    console.error("POST Roadmap Progress Error:", error);
    return NextResponse.json({ error: "Failed to save roadmap progress." }, { status: 500 });
  }
}

/** Mark a topic incomplete. Idempotent. */
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = roadmapProgressSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
    }

    const { roadmapId, topicId } = parsed.data;
    await query(
      "DELETE FROM user_roadmap_progress WHERE user_id = $1 AND roadmap_id = $2 AND topic_id = $3",
      [user.id, roadmapId, topicId]
    );
    return NextResponse.json({ roadmapId, topicId, completed: false });
  } catch (error) {
    console.error("DELETE Roadmap Progress Error:", error);
    return NextResponse.json({ error: "Failed to update roadmap progress." }, { status: 500 });
  }
}

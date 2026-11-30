import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: questionId } = await params;
    const body = await req.json().catch(() => ({}));

    // Interview questions (iq-*) and DSA/core questions share the questions table.
    const itemType = questionId.startsWith("iq-") ? "interview_question" : "dsa_question";

    // Toggle atomically: delete if present, otherwise insert. The unique key
    // (user_id, item_type, item_id) makes a concurrent double insert a no-op.
    const removed = await query(
      "DELETE FROM user_bookmarks WHERE user_id = $1 AND item_type = $2 AND item_id = $3",
      [user.id, itemType, questionId]
    );

    let isBookmarked = false;
    if (!removed.rowCount) {
      await query(
        `INSERT INTO user_bookmarks (user_id, item_type, item_id, note)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, item_type, item_id) DO NOTHING`,
        [user.id, itemType, questionId, typeof body.note === "string" ? body.note.slice(0, 2000) : null]
      );
      isBookmarked = true;
    }

    return NextResponse.json({
      message: isBookmarked ? "Question bookmarked" : "Bookmark removed",
      isBookmarked
    });
  } catch (error) {
    console.error("Bookmark Error:", error);
    return NextResponse.json({ error: "Failed to update bookmark." }, { status: 500 });
  }
}

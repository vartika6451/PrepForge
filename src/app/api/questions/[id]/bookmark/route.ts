import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { bookmarkItemSchema } from "@/lib/validation/bookmarks";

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

    const valid = bookmarkItemSchema.safeParse({ itemType, itemId: questionId });
    if (!valid.success) {
      return NextResponse.json({ error: valid.error.issues[0]?.message || "Invalid question" }, { status: 400 });
    }

    // Toggle atomically: delete if present, otherwise insert. The unique key
    // (user_id, item_type, item_id) makes a concurrent double insert a no-op.
    const removed = await query(
      "DELETE FROM user_bookmarks WHERE user_id = $1 AND item_type = $2 AND item_id = $3",
      [user.id, itemType, questionId]
    );

    let isBookmarked = false;
    if (!removed.rowCount) {
      const note = typeof body.note === "string" ? body.note.trim().slice(0, 2000) : "";
      await withTransaction(async client => {
        await client.query(
          `INSERT INTO user_bookmarks (user_id, item_type, item_id)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, item_type, item_id) DO NOTHING`,
          [user.id, itemType, questionId]
        );
        if (note) {
          await client.query(
            `INSERT INTO user_notes (user_id, item_type, item_id, body)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, item_type, item_id) DO UPDATE SET body = EXCLUDED.body, updated_at = NOW()`,
            [user.id, itemType, questionId, note]
          );
        }
      });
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

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { bookmarkCatalogue } from "@/lib/bookmark-catalogue";
import { bookmarkItemSchema, bookmarkQuerySchema } from "@/lib/validation/bookmarks";
import type { BookmarkItemType } from "@/lib/bookmarks";

export const dynamic = "force-dynamic";

interface BookmarkRow {
  bookmark_id: string;
  item_type: BookmarkItemType;
  item_id: string;
  created_at: string;
  note: string | null;
  user_status: string | null;
}

/**
 * GET /api/bookmarks
 * - default: question bookmarks with their question rows (used by the revisions page)
 * - ?view=all: every bookmark resolved from the catalogue, with the user's note
 * - ?view=keys[&types=a,b]: only (itemType, itemId) pairs, for toggle buttons
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = bookmarkQuerySchema.safeParse({
      view: req.nextUrl.searchParams.get("view") ?? undefined,
      types: req.nextUrl.searchParams.get("types") ?? undefined
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid query" }, { status: 400 });
    }
    const { view, types } = parsed.data;

    if (view === "legacy") {
      const result = await query(
        `SELECT b.id as bookmark_id, n.body as bookmark_note, b.created_at as bookmarked_at,
                q.id, q.type, q.category, q.pattern_or_topic, q.title,
                q.difficulty, q.platform, q.external_url,
                COALESCE(uqp.status, 'not_started') as user_status
         FROM user_bookmarks b
         JOIN questions q ON q.id = b.item_id
         LEFT JOIN user_notes n
           ON n.user_id = b.user_id AND n.item_type = b.item_type AND n.item_id = b.item_id
         LEFT JOIN user_question_progress uqp ON uqp.question_id = q.id AND uqp.user_id = $1
         WHERE b.user_id = $1 AND b.item_type IN ('dsa_question', 'interview_question')
         ORDER BY b.created_at DESC`,
        [user.id]
      );
      return NextResponse.json({ count: result.rowCount, bookmarks: result.rows });
    }

    if (view === "keys") {
      const result = await query<{ item_type: string; item_id: string }>(
        `SELECT item_type, item_id FROM user_bookmarks
         WHERE user_id = $1 AND ($2::text[] = '{}' OR item_type = ANY($2::text[]))`,
        [user.id, types]
      );
      return NextResponse.json({
        bookmarks: result.rows.map(row => ({ itemType: row.item_type, itemId: row.item_id }))
      });
    }

    const result = await query<BookmarkRow>(
      `SELECT b.id AS bookmark_id, b.item_type, b.item_id, b.created_at, n.body AS note,
              uqp.status AS user_status
       FROM user_bookmarks b
       LEFT JOIN user_notes n
         ON n.user_id = b.user_id AND n.item_type = b.item_type AND n.item_id = b.item_id
       LEFT JOIN user_question_progress uqp
         ON uqp.user_id = b.user_id AND uqp.question_id = b.item_id
        AND b.item_type IN ('dsa_question', 'interview_question')
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [user.id]
    );

    // Titles and links come from the catalogue. Rows for items that no longer exist are skipped.
    const bookmarks = result.rows.flatMap(row => {
      const item = bookmarkCatalogue.resolve(row.item_type, row.item_id);
      if (!item) return [];
      return [
        {
          bookmarkId: row.bookmark_id,
          ...item,
          note: row.note ?? "",
          status: row.user_status,
          createdAt: row.created_at
        }
      ];
    });
    return NextResponse.json({ count: bookmarks.length, bookmarks });
  } catch (error) {
    console.error("GET Bookmarks Error:", error);
    return NextResponse.json({ error: "Failed to fetch bookmarks." }, { status: 500 });
  }
}

/** Add a bookmark. Idempotent. */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = bookmarkItemSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid bookmark" }, { status: 400 });
    }

    const { itemType, itemId } = parsed.data;
    await query(
      `INSERT INTO user_bookmarks (user_id, item_type, item_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, item_type, item_id) DO NOTHING`,
      [user.id, itemType, itemId]
    );
    return NextResponse.json({ itemType, itemId, isBookmarked: true }, { status: 201 });
  } catch (error) {
    console.error("POST Bookmark Error:", error);
    return NextResponse.json({ error: "Failed to save bookmark." }, { status: 500 });
  }
}

/** Remove a bookmark. Idempotent. The personal note is kept. */
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = bookmarkItemSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid bookmark" }, { status: 400 });
    }

    const { itemType, itemId } = parsed.data;
    await query("DELETE FROM user_bookmarks WHERE user_id = $1 AND item_type = $2 AND item_id = $3", [
      user.id,
      itemType,
      itemId
    ]);
    return NextResponse.json({ itemType, itemId, isBookmarked: false });
  } catch (error) {
    console.error("DELETE Bookmark Error:", error);
    return NextResponse.json({ error: "Failed to remove bookmark." }, { status: 500 });
  }
}

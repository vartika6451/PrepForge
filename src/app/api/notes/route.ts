import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { noteSchema } from "@/lib/validation/bookmarks";

export const dynamic = "force-dynamic";

/** Save or clear the signed-in user's private note for a catalogue item. An empty body deletes the note. */
export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = noteSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid note" }, { status: 400 });
    }

    const { itemType, itemId } = parsed.data;
    const body = parsed.data.body.trim();

    if (body === "") {
      await query("DELETE FROM user_notes WHERE user_id = $1 AND item_type = $2 AND item_id = $3", [
        user.id,
        itemType,
        itemId
      ]);
    } else {
      await query(
        `INSERT INTO user_notes (user_id, item_type, item_id, body)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, item_type, item_id)
         DO UPDATE SET body = EXCLUDED.body, updated_at = NOW()`,
        [user.id, itemType, itemId, body]
      );
    }
    return NextResponse.json({ itemType, itemId, note: body });
  } catch (error) {
    console.error("PUT Note Error:", error);
    return NextResponse.json({ error: "Failed to save note." }, { status: 500 });
  }
}

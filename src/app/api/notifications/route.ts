import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { getUserToday } from "@/lib/user-time";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Dynamic generation of system notifications (e.g. overdue tasks or revisions).
    // Each alert carries a per-day dedupe_key; the unique index on
    // (user_id, dedupe_key) plus ON CONFLICT DO NOTHING makes concurrent
    // requests safe (B-11), so no check-then-insert race is possible.
    const todayStr = await getUserToday(user.id);

    const overdueRes = await query(
      `SELECT count(*)::int as count FROM tasks WHERE user_id = $1 AND due_date < $2 AND is_completed = FALSE`,
      [user.id, todayStr]
    );
    const overdueCount = overdueRes.rows[0]?.count || 0;
    if (overdueCount > 0) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, link_url, dedupe_key)
         VALUES ($1, 'Overdue Tasks Alert ⚠', $2, 'task_due', '/planner', $3)
         ON CONFLICT (user_id, dedupe_key) WHERE dedupe_key IS NOT NULL DO NOTHING`,
        [
          user.id,
          `You have ${overdueCount} task${overdueCount > 1 ? "s" : ""} overdue. Use the Study Planner to reschedule them to today!`,
          `task_due:${todayStr}`
        ]
      );
    }

    const revsRes = await query(
      `SELECT count(*)::int as count FROM revision_schedules WHERE user_id = $1 AND scheduled_date <= $2 AND is_completed = FALSE`,
      [user.id, todayStr]
    );
    const revCount = revsRes.rows[0]?.count || 0;
    if (revCount > 0) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, link_url, dedupe_key)
         VALUES ($1, 'Spaced Repetition Due 🧠', $2, 'revision_due', '/revisions', $3)
         ON CONFLICT (user_id, dedupe_key) WHERE dedupe_key IS NOT NULL DO NOTHING`,
        [
          user.id,
          `You have ${revCount} question revision${revCount > 1 ? "s" : ""} scheduled for today to cement your memory.`,
          `revision_due:${todayStr}`
        ]
      );
    }

    const notifRes = await query(
      `SELECT id, title, message, type, is_read, link_url, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 30`,
      [user.id]
    );

    const unreadCount = notifRes.rows.filter(n => !n.is_read).length;

    return NextResponse.json({
      notifications: notifRes.rows,
      unreadCount
    });
  } catch (error) {
    console.error("GET Notifications Error:", error);
    return NextResponse.json({ error: "Failed to fetch notifications." }, { status: 500 });
  }
}

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Mark all as read
    await query("UPDATE notifications SET is_read = TRUE WHERE user_id = $1", [user.id]);
    return NextResponse.json({ message: "All notifications marked as read." });
  } catch (error) {
    console.error("Mark Read Error:", error);
    return NextResponse.json({ error: "Failed to mark notifications read." }, { status: 500 });
  }
}

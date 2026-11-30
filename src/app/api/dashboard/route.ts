import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { DSA_QUESTIONS } from "@/data/questions";
import {
  computeStreaks,
  getCountdownDays,
  getLastDates,
  getWeekdayLabel
} from "@/lib/stats";
import {
  loadInterviewOverview,
  loadProjectOverview,
  loadRecentResources,
  loadRoadmapOverview
} from "@/lib/dashboard-data";
import { getUserToday } from "@/lib/user-time";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;
    const todayStr = await getUserToday(userId);

    // 1. Fetch user profile
    const profileRes = await query(
      `SELECT full_name, target_role, target_companies, target_date::text AS target_date,
              daily_study_hours, focus_areas, preferred_language, onboarding_completed
       FROM profiles WHERE user_id = $1`,
      [userId]
    );
    const profile = profileRes.rows[0] || {};

    // 2. Fetch today's tasks
    const todayTasksRes = await query(
      `SELECT t.id, t.title, t.description, t.category, t.priority,
              t.estimated_minutes, t.due_date, t.is_completed, t.completed_at,
              t.related_question_id,
              q.difficulty as question_difficulty,
              q.platform as question_platform,
              q.external_url as question_url
       FROM tasks t
       LEFT JOIN questions q ON q.id = t.related_question_id
       WHERE t.user_id = $1 AND t.due_date = $2
       ORDER BY t.is_completed ASC, 
                CASE t.priority 
                  WHEN 'urgent' THEN 1 
                  WHEN 'high' THEN 2 
                  WHEN 'medium' THEN 3 
                  ELSE 4 
                END ASC,
                t.created_at ASC`,
      [userId, todayStr]
    );

    // 3. Overall tasks statistics
    const tasksStatRes = await query(
      `SELECT 
        COUNT(*)::int as total_tasks,
        COUNT(*) FILTER (WHERE is_completed = TRUE)::int as completed_tasks
       FROM tasks
       WHERE user_id = $1`,
      [userId]
    );
    const totalTasks = tasksStatRes.rows[0]?.total_tasks || 0;
    const completedTasks = tasksStatRes.rows[0]?.completed_tasks || 0;
    const completionPercentage =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // 4. DSA Solved breakdown from user_question_progress
    const dsaStatRes = await query(
      `SELECT 
        COUNT(*)::int as total_solved,
        COUNT(*) FILTER (WHERE q.difficulty = 'Easy')::int as easy_solved,
        COUNT(*) FILTER (WHERE q.difficulty = 'Medium')::int as medium_solved,
        COUNT(*) FILTER (WHERE q.difficulty = 'Hard')::int as hard_solved
       FROM user_question_progress uqp
       JOIN questions q ON q.id = uqp.question_id
       WHERE uqp.user_id = $1 AND q.type = 'dsa' AND uqp.status IN ('solved', 'mastered')`,
      [userId]
    );
    const dsaStats = dsaStatRes.rows[0] || {
      total_solved: 0,
      easy_solved: 0,
      medium_solved: 0,
      hard_solved: 0
    };

    // Total available DSA questions
    const totalDsaCount = DSA_QUESTIONS.length;

    // 5. Development questions completed
    const devStatRes = await query(
      `SELECT COUNT(*)::int as count
       FROM user_question_progress uqp
       JOIN questions q ON q.id = uqp.question_id
       WHERE uqp.user_id = $1 AND q.type = 'development' AND uqp.status IN ('solved', 'mastered')`,
      [userId]
    );
    const devCompleted = devStatRes.rows[0]?.count || 0;

    // 6. Core CS and SQL questions completed
    const csStatRes = await query(
      `SELECT COUNT(*)::int as count
       FROM user_question_progress uqp
       JOIN questions q ON q.id = uqp.question_id
       WHERE uqp.user_id = $1 AND q.type IN ('core_cs', 'sql') AND uqp.status IN ('solved', 'mastered')`,
      [userId]
    );
    const csCompleted = csStatRes.rows[0]?.count || 0;

    // 7. Total study time (from task_completions + study_sessions)
    const studyTimeRes = await query(
      `SELECT 
        (COALESCE((SELECT SUM(actual_minutes) FROM task_completions WHERE user_id = $1), 0) +
         COALESCE((SELECT SUM(duration_minutes) FROM study_sessions WHERE user_id = $1), 0))::int as total_minutes`,
      [userId]
    );
    const totalStudyMinutes = studyTimeRes.rows[0]?.total_minutes || 0;

    // 8. Streak and weekly activity from daily_activity and task_completions
    const activityRes = await query<{
      act_date: string;
      tasks: number;
      minutes: number;
      dsa: number;
    }>(
      `SELECT d.activity_date::text AS act_date,
              d.tasks_completed AS tasks, d.study_minutes AS minutes, d.dsa_solved AS dsa
       FROM daily_activity d
       WHERE d.user_id = $1
         AND (d.tasks_completed > 0 OR d.study_minutes > 0 OR d.dsa_solved > 0)`,
      [userId]
    );
    const completionDatesRes = await query<{ act_date: string }>(
      `SELECT DISTINCT completion_date::text AS act_date FROM task_completions WHERE user_id = $1`,
      [userId]
    );
    const activeDates = new Set([
      ...activityRes.rows.map(r => r.act_date),
      ...completionDatesRes.rows.map(r => r.act_date)
    ]);
    const { current: currentStreak, longest: longestStreak } = computeStreaks(activeDates, todayStr);

    const activityByDate = new Map(activityRes.rows.map(r => [r.act_date, r]));
    const weeklyChartData = getLastDates(todayStr, 7).map(date => {
      const row = activityByDate.get(date);
      return {
        date,
        day: getWeekdayLabel(date),
        active: activeDates.has(date),
        tasks: row?.tasks ?? 0,
        studyMinutes: row?.minutes ?? 0,
        dsa: row?.dsa ?? 0
      };
    });
    const studyMinutesToday = activityByDate.get(todayStr)?.minutes ?? 0;

    // 9. Upcoming revisions
    const upcomingRevisionsRes = await query(
      `SELECT rs.id, rs.scheduled_date::text AS scheduled_date, q.id as question_id, q.title, q.difficulty, q.type
       FROM revision_schedules rs
       JOIN questions q ON q.id = rs.question_id
       WHERE rs.user_id = $1 AND rs.is_completed = FALSE AND rs.scheduled_date >= $2
       ORDER BY rs.scheduled_date ASC
       LIMIT 5`,
      [userId, todayStr]
    );

    // 10. Upcoming tasks after today, soonest first
    const upcomingTasksRes = await query(
      `SELECT id, title, category, priority, due_date::text AS due_date, estimated_minutes
       FROM tasks
       WHERE user_id = $1 AND is_completed = FALSE AND due_date > $2
       ORDER BY due_date ASC, created_at ASC
       LIMIT 5`,
      [userId, todayStr]
    );

    // 11. Roadmaps, interview prep, projects, recently accessed resources
    const [roadmaps, interview, projects, recentResources] = await Promise.all([
      loadRoadmapOverview(userId),
      loadInterviewOverview(userId),
      loadProjectOverview(userId),
      loadRecentResources(userId, 5)
    ]);

    const daysUntilInterview = getCountdownDays(profile.target_date, todayStr);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      profile,
      today: {
        date: todayStr,
        displayDate: new Date(`${todayStr}T00:00:00Z`).toLocaleDateString("en-US", {
          timeZone: "UTC",
          weekday: "long",
          month: "short",
          day: "numeric",
          year: "numeric"
        }),
        tasks: todayTasksRes.rows,
        completedCount: todayTasksRes.rows.filter(t => t.is_completed).length,
        totalCount: todayTasksRes.rows.length
      },
      stats: {
        completionPercentage,
        totalTasks,
        completedTasks,
        currentStreak,
        longestStreak,
        totalStudyMinutes,
        dsa: {
          solved: dsaStats.total_solved,
          total: totalDsaCount,
          easy: dsaStats.easy_solved,
          medium: dsaStats.medium_solved,
          hard: dsaStats.hard_solved
        },
        devCompleted,
        csCompleted
      },
      dailyGoal: {
        studyMinutesToday,
        goalMinutes: (Number(profile.daily_study_hours) || 0) * 60,
        tasksCompleted: todayTasksRes.rows.filter(t => t.is_completed).length,
        tasksTotal: todayTasksRes.rows.length
      },
      weeklyChartData,
      upcomingRevisions: upcomingRevisionsRes.rows,
      upcomingTasks: upcomingTasksRes.rows,
      roadmaps,
      interview,
      projects,
      recentResources,
      continueLearning: { nextTopic: roadmaps.next, activeProjects: projects.active.slice(0, 2) },
      daysUntilInterview
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard statistics." },
      { status: 500 }
    );
  }
}

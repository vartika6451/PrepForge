import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { getUserToday } from "@/lib/user-time";
import { addDaysToDateString } from "@/lib/time";
import { loadInterviewOverview, loadProjectOverview, loadRoadmapOverview } from "@/lib/dashboard-data";
import {
  computeStreaks,
  getDistribution,
  getLastDates,
  getMonthlyConsistency,
  getPercent,
  getWeekdayLabel
} from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;
    const todayStr = await getUserToday(userId);

    // 1. Daily activity (one row per active day), dates in the user's timezone
    const activityRes = await query<{ act_date: string; tasks: number; minutes: number; dsa: number }>(
      `SELECT activity_date::text AS act_date, tasks_completed AS tasks,
              study_minutes AS minutes, dsa_solved AS dsa
       FROM daily_activity
       WHERE user_id = $1 AND activity_date <= $2`,
      [userId, todayStr]
    );
    const completionDatesRes = await query<{ act_date: string }>(
      `SELECT DISTINCT completion_date::text AS act_date FROM task_completions
       WHERE user_id = $1 AND completion_date <= $2`,
      [userId, todayStr]
    );
    const activityByDate = new Map(activityRes.rows.map(r => [r.act_date, r]));
    const activeDateSet = new Set<string>(completionDatesRes.rows.map(r => r.act_date));
    for (const r of activityRes.rows) {
      if (r.tasks > 0 || r.minutes > 0 || r.dsa > 0) activeDateSet.add(r.act_date);
    }
    const activeDays = activeDateSet.size;
    const { current: currentStreak, longest: longestStreak } = computeStreaks(activeDateSet, todayStr);
    const monthlyConsistency = getMonthlyConsistency(activeDateSet, todayStr, 6);

    // 2. Planned vs Completed tasks
    const tasksRes = await query(
      `SELECT 
        COUNT(*)::int as total_planned,
        COUNT(*) FILTER (WHERE is_completed = TRUE)::int as total_completed
       FROM tasks
       WHERE user_id = $1`,
      [userId]
    );
    const totalPlanned = tasksRes.rows[0]?.total_planned || 0;
    const totalCompleted = tasksRes.rows[0]?.total_completed || 0;
    const overallCompletionRate = getPercent(totalCompleted, totalPlanned);

    // 3. DSA Solved by difficulty
    const dsaDiffRes = await query(
      `SELECT 
        q.difficulty,
        COUNT(DISTINCT q.id)::int as solved_count
       FROM user_question_progress uqp
       JOIN questions q ON q.id = uqp.question_id
       WHERE uqp.user_id = $1 AND q.type = 'dsa' AND uqp.status IN ('solved', 'mastered')
       GROUP BY q.difficulty`,
      [userId]
    );

    const dsaByDifficulty = {
      Easy: 0,
      Medium: 0,
      Hard: 0
    };
    for (const row of dsaDiffRes.rows) {
      if (row.difficulty in dsaByDifficulty) {
        dsaByDifficulty[row.difficulty as keyof typeof dsaByDifficulty] = row.solved_count;
      }
    }

    // 4. DSA Solved by topic / pattern
    const dsaTopicsRes = await query(
      `SELECT 
        q.category as topic,
        COUNT(DISTINCT q.id)::int as solved_count,
        (SELECT COUNT(*)::int FROM questions q2 WHERE q2.category = q.category AND q2.type = 'dsa') as total_in_topic
       FROM questions q
       LEFT JOIN user_question_progress uqp ON uqp.question_id = q.id AND uqp.user_id = $1 AND uqp.status IN ('solved', 'mastered')
       WHERE q.type = 'dsa'
       GROUP BY q.category
       ORDER BY solved_count DESC, topic ASC`,
      [userId]
    );

    // 5. Development questions by category
    const devCatsRes = await query(
      `SELECT 
        q.category,
        COUNT(DISTINCT q.id)::int as total,
        COUNT(DISTINCT uqp.question_id)::int as completed
       FROM questions q
       LEFT JOIN user_question_progress uqp ON uqp.question_id = q.id AND uqp.user_id = $1 AND uqp.status IN ('solved', 'mastered')
       WHERE q.type = 'development'
       GROUP BY q.category
       ORDER BY completed DESC, q.category ASC`,
      [userId]
    );

    // 6. Study hours by week (last 4 weeks, ending today)
    const weeklyHours = [];
    for (let w = 3; w >= 0; w--) {
      const days = getLastDates(addDaysToDateString(todayStr, -w * 7), 7);
      const rows = days.map(d => activityByDate.get(d));
      const minutes = rows.reduce((sum, r) => sum + (r?.minutes ?? 0), 0);
      weeklyHours.push({
        label: w === 0 ? "This week" : `${w}w ago`,
        hours: Math.round((minutes / 60) * 10) / 10,
        tasks: rows.reduce((sum, r) => sum + (r?.tasks ?? 0), 0)
      });
    }

    // 6b. Weekly activity: last 7 days
    const weeklyActivity = getLastDates(todayStr, 7).map(date => {
      const r = activityByDate.get(date);
      return {
        date,
        day: getWeekdayLabel(date),
        tasks: r?.tasks ?? 0,
        dsa: r?.dsa ?? 0,
        minutes: r?.minutes ?? 0
      };
    });

    // 7. Activity heatmap (last 90 days)
    const heatmap = getLastDates(todayStr, 90).map(date => {
      const row = activityByDate.get(date);
      const tasks = row?.tasks ?? 0;
      const mins = row?.minutes ?? 0;
      const dsa = row?.dsa ?? 0;
      const score = tasks + dsa + Math.floor(mins / 30);
      let level = 0;
      if (score >= 5) level = 4;
      else if (score >= 3) level = 3;
      else if (score >= 2) level = 2;
      else if (score >= 1) level = 1;
      return { date, level, tasks, studyMinutes: mins, dsaSolved: dsa };
    });

    // 7b. Questions completed by type, topics, projects, interview revisions
    const completedByTypeRes = await query<{ type: string; count: number }>(
      `SELECT q.type, COUNT(*)::int AS count
       FROM user_question_progress uqp
       JOIN questions q ON q.id = uqp.question_id
       WHERE uqp.user_id = $1 AND uqp.status IN ('solved', 'mastered')
       GROUP BY q.type`,
      [userId]
    );
    const completedByType: Record<string, number> = {};
    for (const row of completedByTypeRes.rows) completedByType[row.type] = row.count;
    const questionsCompleted = Object.values(completedByType).reduce((sum, n) => sum + n, 0);

    const [roadmaps, interview, projects] = await Promise.all([
      loadRoadmapOverview(userId),
      loadInterviewOverview(userId),
      loadProjectOverview(userId)
    ]);

    const learningDistribution = getDistribution({
      dsa: completedByType.dsa ?? 0,
      core_cs: (completedByType.core_cs ?? 0) + (completedByType.sql ?? 0),
      interview: interview.revised,
      roadmap: roadmaps.topicsCompleted,
      projects: projects.completed
    });

    // 8. Strongest and Weakest topics
    const strongestTopics = dsaTopicsRes.rows.filter(t => t.solved_count > 0).slice(0, 3);
    const weakestTopics = dsaTopicsRes.rows.filter(t => t.solved_count === 0).slice(0, 3);

    return NextResponse.json({
      activeDays,
      currentStreak,
      longestStreak,
      questionsCompleted,
      completedByType,
      topics: { completed: roadmaps.topicsCompleted, total: roadmaps.topicsTotal },
      interview,
      projects: { completed: projects.completed, total: projects.total },
      learningDistribution,
      monthlyConsistency,
      weeklyActivity,
      tasks: {
        totalPlanned,
        totalCompleted,
        overallCompletionRate
      },
      dsaByDifficulty,
      dsaTopics: dsaTopicsRes.rows,
      devCategories: devCatsRes.rows,
      weeklyHours,
      heatmap,
      insights: {
        strongestTopics,
        weakestTopics
      }
    });
  } catch (error) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: "Failed to generate analytics." }, { status: 500 });
  }
}

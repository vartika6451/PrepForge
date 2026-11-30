import { query } from "@/lib/db";
import { DEV_ROADMAPS, getRoadmapProgressPercent } from "@/data/dev-roadmaps";
import { PROJECTS } from "@/data/projects";
import { INTERVIEW_QUESTIONS } from "@/data/interview-questions";
import { bookmarkCatalogue } from "@/lib/bookmark-catalogue";
import { makeRoadmapTopicItemId } from "@/lib/bookmarks";
import { getMilestonePercent } from "@/lib/project-progress";
import { getNextRoadmapTopic, getPercent, mergeRecentItems, type NextTopic, type RecentItem } from "@/lib/stats";

/** Server-only loaders shared by the dashboard and analytics routes. Every query is scoped by user_id. */

export interface RoadmapProgressSummary {
  roadmapId: string;
  slug: string;
  title: string;
  completed: number;
  total: number;
  percent: number;
}

export interface RoadmapOverview {
  roadmaps: RoadmapProgressSummary[];
  topicsCompleted: number;
  topicsTotal: number;
  next: NextTopic | null;
}

export async function loadRoadmapOverview(userId: string): Promise<RoadmapOverview> {
  const res = await query<{ roadmap_id: string; topic_id: string; completed_at: string }>(
    `SELECT roadmap_id, topic_id, completed_at FROM user_roadmap_progress WHERE user_id = $1`,
    [userId]
  );
  const known = res.rows.filter(row =>
    DEV_ROADMAPS.some(r => r.id === row.roadmap_id && r.topics.some(t => t.id === row.topic_id))
  );
  const roadmaps = DEV_ROADMAPS.map(roadmap => {
    const ids = known.filter(row => row.roadmap_id === roadmap.id).map(row => row.topic_id);
    return {
      roadmapId: roadmap.id,
      slug: roadmap.slug,
      title: roadmap.title,
      completed: new Set(ids).size,
      total: roadmap.topics.length,
      percent: getRoadmapProgressPercent(roadmap, ids)
    };
  });
  return {
    roadmaps,
    topicsCompleted: roadmaps.reduce((sum, r) => sum + r.completed, 0),
    topicsTotal: roadmaps.reduce((sum, r) => sum + r.total, 0),
    next: getNextRoadmapTopic(
      DEV_ROADMAPS,
      known.map(row => ({ roadmapId: row.roadmap_id, topicId: row.topic_id, at: new Date(row.completed_at).toISOString() }))
    )
  };
}

export interface ProjectOverview {
  total: number;
  saved: number;
  inProgress: number;
  completed: number;
  /** Projects the user is working on, with milestone completion. */
  active: { slug: string; title: string; percent: number }[];
}

export async function loadProjectOverview(userId: string): Promise<ProjectOverview> {
  const [progress, milestones] = await Promise.all([
    query<{ project_id: string; status: string; updated_at: string }>(
      `SELECT project_id, status, updated_at FROM user_project_progress WHERE user_id = $1 ORDER BY updated_at DESC`,
      [userId]
    ),
    query<{ project_id: string; milestone_id: string }>(
      `SELECT project_id, milestone_id FROM user_project_milestones WHERE user_id = $1`,
      [userId]
    )
  ]);
  const overview: ProjectOverview = { total: PROJECTS.length, saved: 0, inProgress: 0, completed: 0, active: [] };
  for (const row of progress.rows) {
    const project = PROJECTS.find(p => p.id === row.project_id);
    if (!project) continue;
    if (row.status === "saved") overview.saved++;
    else if (row.status === "completed") overview.completed++;
    else if (row.status === "in_progress") {
      overview.inProgress++;
      const done = milestones.rows.filter(m => m.project_id === row.project_id).map(m => m.milestone_id);
      overview.active.push({
        slug: project.slug,
        title: project.title,
        percent: getMilestonePercent(project.milestones.map(m => m.id), done)
      });
    }
  }
  return overview;
}

export interface InterviewOverview {
  revised: number;
  total: number;
  percent: number;
}

export async function loadInterviewOverview(userId: string): Promise<InterviewOverview> {
  const res = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM user_question_progress
     WHERE user_id = $1 AND question_id LIKE 'iq-%' AND revised_count > 0`,
    [userId]
  );
  const revised = res.rows[0]?.count ?? 0;
  const total = INTERVIEW_QUESTIONS.length;
  return { revised, total, percent: getPercent(revised, total) };
}

/**
 * Recently accessed resources, derived from existing tables (no separate tracking table):
 * latest bookmarks, notes, question progress, completed roadmap topics and project progress.
 */
export async function loadRecentResources(userId: string, limit: number): Promise<RecentItem[]> {
  const [bookmarks, notes, questions, topics, projects] = await Promise.all([
    query<{ item_type: string; item_id: string; at: string }>(
      `SELECT item_type, item_id, created_at AS at FROM user_bookmarks
       WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20`,
      [userId]
    ),
    query<{ item_type: string; item_id: string; at: string }>(
      `SELECT item_type, item_id, updated_at AS at FROM user_notes
       WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 20`,
      [userId]
    ),
    query<{ question_id: string; at: string }>(
      `SELECT question_id, updated_at AS at FROM user_question_progress
       WHERE user_id = $1 AND status <> 'not_started' ORDER BY updated_at DESC LIMIT 20`,
      [userId]
    ),
    query<{ roadmap_id: string; topic_id: string; at: string }>(
      `SELECT roadmap_id, topic_id, completed_at AS at FROM user_roadmap_progress
       WHERE user_id = $1 ORDER BY completed_at DESC LIMIT 20`,
      [userId]
    ),
    query<{ project_id: string; at: string }>(
      `SELECT project_id, updated_at AS at FROM user_project_progress
       WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 20`,
      [userId]
    )
  ]);

  const items: RecentItem[] = [];
  const add = (type: string, id: string, at: string) => {
    if (!isResolvableType(type)) return;
    const resolved = bookmarkCatalogue.resolve(type, id);
    if (!resolved) return;
    items.push({
      key: `${type}:${id}`,
      title: resolved.title,
      subtitle: resolved.subtitle,
      href: resolved.href,
      at: new Date(at).toISOString()
    });
  };
  for (const row of bookmarks.rows) add(row.item_type, row.item_id, row.at);
  for (const row of notes.rows) add(row.item_type, row.item_id, row.at);
  for (const row of questions.rows) add(row.question_id.startsWith("iq-") ? "interview_question" : "dsa_question", row.question_id, row.at);
  for (const row of topics.rows) add("roadmap_topic", makeRoadmapTopicItemId(row.roadmap_id, row.topic_id), row.at);
  for (const row of projects.rows) add("project", row.project_id, row.at);
  return mergeRecentItems(items, limit);
}

const RESOLVABLE = ["dsa_question", "interview_question", "resource", "project", "topic", "roadmap_topic"] as const;
type ResolvableType = (typeof RESOLVABLE)[number];

function isResolvableType(value: string): value is ResolvableType {
  return (RESOLVABLE as readonly string[]).includes(value);
}

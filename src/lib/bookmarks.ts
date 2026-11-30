import type { DSAQuestion, InterviewQuestion, LearningResource, Project } from "../types";
import type { WebDevTopicMeta } from "../types/web-dev";

/** Item types a user can bookmark or attach a note to. Mirrors the CHECK constraint on user_bookmarks. */
export const BOOKMARK_ITEM_TYPES = [
  "dsa_question",
  "interview_question",
  "resource",
  "project",
  "topic",
  "roadmap_topic"
] as const;

export type BookmarkItemType = (typeof BOOKMARK_ITEM_TYPES)[number];

export const BOOKMARK_TYPE_LABELS: Record<BookmarkItemType, string> = {
  dsa_question: "DSA question",
  interview_question: "Interview question",
  resource: "Learning resource",
  project: "Project",
  topic: "Topic",
  roadmap_topic: "Roadmap topic"
};

/** Longest personal note, matching user_notes.body. */
export const NOTE_MAX_LENGTH = 5000;
export const ITEM_ID_MAX_LENGTH = 100;

export function isBookmarkItemType(value: unknown): value is BookmarkItemType {
  return typeof value === "string" && (BOOKMARK_ITEM_TYPES as readonly string[]).includes(value);
}

/** Roadmap topics are keyed as "<roadmapId>:<topicId>". */
export function makeRoadmapTopicItemId(roadmapId: string, topicId: string): string {
  return `${roadmapId}:${topicId}`;
}

/** Display data for a bookmarked item, always resolved from the catalogue (never from the client). */
export interface ResolvedBookmarkItem {
  itemType: BookmarkItemType;
  itemId: string;
  title: string;
  subtitle: string;
  /** Internal page for the item. */
  href: string;
  /** Outside link (problem or resource), when the item has one. */
  externalUrl: string | null;
}

export interface CoreCsLike {
  id: string;
  title: string;
  subject: string;
  topic: string;
}

export interface RoadmapLike {
  id: string;
  slug: string;
  title: string;
  topics: { id: string; title: string }[];
}

export interface BookmarkCatalogueData {
  dsaQuestions: readonly Pick<DSAQuestion, "id" | "title" | "externalUrl" | "platform" | "patternSlugs">[];
  coreCsQuestions: readonly CoreCsLike[];
  interviewQuestions: readonly Pick<InterviewQuestion, "id" | "title" | "technologySlug" | "topic">[];
  resources: readonly Pick<LearningResource, "id" | "title" | "url" | "technologySlug" | "provider">[];
  projects: readonly Pick<Project, "id" | "slug" | "title" | "labCategory">[];
  topics: readonly Pick<WebDevTopicMeta, "id" | "name" | "shortDescription">[];
  roadmaps: readonly RoadmapLike[];
}

export interface BookmarkCatalogue {
  has(itemType: BookmarkItemType, itemId: string): boolean;
  resolve(itemType: BookmarkItemType, itemId: string): ResolvedBookmarkItem | null;
}

/** Build a lookup over the typed catalogue. Pure, so tests can pass the real data or fixtures. */
export function createBookmarkCatalogue(data: BookmarkCatalogueData): BookmarkCatalogue {
  const dsa = new Map(data.dsaQuestions.map(q => [q.id, q]));
  const cs = new Map(data.coreCsQuestions.map(q => [q.id, q]));
  const interview = new Map(data.interviewQuestions.map(q => [q.id, q]));
  const resources = new Map(data.resources.map(r => [r.id, r]));
  const projects = new Map(data.projects.map(p => [p.id, p]));
  const topics = new Map<string, (typeof data.topics)[number]>(data.topics.map(t => [t.id, t]));
  const roadmaps = new Map(data.roadmaps.map(r => [r.id, r]));

  function resolve(itemType: BookmarkItemType, itemId: string): ResolvedBookmarkItem | null {
    switch (itemType) {
      case "dsa_question": {
        // Core CS questions share the dsa_question type (see /api/questions/[id]/bookmark).
        const q = dsa.get(itemId);
        if (q) {
          const pattern = q.patternSlugs[0];
          return {
            itemType,
            itemId,
            title: q.title,
            subtitle: `DSA on ${q.platform}`,
            href: pattern ? `/dsa-patterns/${pattern}` : "/dsa-patterns",
            externalUrl: q.externalUrl
          };
        }
        const c = cs.get(itemId);
        if (c) {
          return {
            itemType,
            itemId,
            title: c.title,
            subtitle: `${c.subject}: ${c.topic}`,
            href: "/core-cs",
            externalUrl: null
          };
        }
        return null;
      }
      case "interview_question": {
        const q = interview.get(itemId);
        if (!q) return null;
        return {
          itemType,
          itemId,
          title: q.title,
          subtitle: q.topic,
          href: `/interview-questions/${q.technologySlug}`,
          externalUrl: null
        };
      }
      case "resource": {
        const r = resources.get(itemId);
        if (!r) return null;
        return {
          itemType,
          itemId,
          title: r.title,
          subtitle: r.provider,
          href: `/developer/${r.technologySlug}`,
          externalUrl: r.url
        };
      }
      case "project": {
        const p = projects.get(itemId);
        if (!p) return null;
        return { itemType, itemId, title: p.title, subtitle: p.labCategory, href: `/projects/${p.slug}`, externalUrl: null };
      }
      case "topic": {
        const t = topics.get(itemId);
        if (!t) return null;
        return {
          itemType,
          itemId,
          title: t.name,
          subtitle: t.shortDescription,
          href: `/developer?topic=${encodeURIComponent(t.id)}`,
          externalUrl: null
        };
      }
      case "roadmap_topic": {
        const [roadmapId, topicId] = itemId.split(":");
        const roadmap = roadmapId ? roadmaps.get(roadmapId) : undefined;
        const topic = roadmap?.topics.find(t => t.id === topicId);
        if (!roadmap || !topic) return null;
        return {
          itemType,
          itemId,
          title: topic.title,
          subtitle: roadmap.title,
          href: `/roadmaps/${roadmap.slug}`,
          externalUrl: null
        };
      }
    }
  }

  return { resolve, has: (itemType, itemId) => resolve(itemType, itemId) !== null };
}

export interface BookmarkInput {
  itemType: BookmarkItemType;
  itemId: string;
}

export type BookmarkInputResult =
  | { ok: true; value: BookmarkInput }
  | { ok: false; error: string };

/** Validate a client supplied (itemType, itemId) pair against the catalogue. Used by the zod schemas. */
export function checkBookmarkInput(
  catalogue: BookmarkCatalogue,
  itemType: unknown,
  itemId: unknown
): BookmarkInputResult {
  if (!isBookmarkItemType(itemType)) return { ok: false, error: "Unknown item type" };
  if (typeof itemId !== "string" || itemId.length === 0 || itemId.length > ITEM_ID_MAX_LENGTH) {
    return { ok: false, error: "Invalid item id" };
  }
  if (!catalogue.has(itemType, itemId)) return { ok: false, error: "Unknown item" };
  return { ok: true, value: { itemType, itemId } };
}

/** Case-insensitive search across the resolved text and the user's note. */
export function matchesBookmarkSearch(
  item: { title: string; subtitle: string; note: string | null },
  search: string
): boolean {
  const needle = search.trim().toLowerCase();
  if (!needle) return true;
  return [item.title, item.subtitle, item.note ?? ""].some(text => text.toLowerCase().includes(needle));
}

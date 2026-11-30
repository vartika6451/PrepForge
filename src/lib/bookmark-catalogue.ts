import { DSA_QUESTIONS } from "@/data/questions";
import { CORE_CS_QUESTIONS } from "@/data/core-cs";
import { INTERVIEW_QUESTIONS } from "@/data/interview-questions";
import { FREE_RESOURCES } from "@/data/resources";
import { PROJECTS } from "@/data/projects";
import { WEB_DEV_TOPICS } from "@/data/web-dev-topics";
import { DEV_ROADMAPS } from "@/data/dev-roadmaps";
import { createBookmarkCatalogue } from "@/lib/bookmarks";

/** Server-side catalogue used to validate and resolve bookmark items. */
export const bookmarkCatalogue = createBookmarkCatalogue({
  dsaQuestions: DSA_QUESTIONS,
  coreCsQuestions: CORE_CS_QUESTIONS,
  interviewQuestions: INTERVIEW_QUESTIONS,
  resources: FREE_RESOURCES,
  projects: PROJECTS,
  topics: WEB_DEV_TOPICS,
  roadmaps: DEV_ROADMAPS
});

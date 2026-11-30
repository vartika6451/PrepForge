export type Difficulty = "Easy" | "Medium" | "Hard";
export type SkillLevel = "Beginner" | "Intermediate" | "Advanced" | "All Levels";
export type Platform = "LeetCode" | "HackerRank" | "Codeforces" | "InterviewBit";
export type PricingCategory = "Free" | "Paid" | "Subscription";

export interface Pattern {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: "Core Patterns" | "Advanced Techniques" | "Data Structure Patterns";
  recognitionHints: string[];
  /** Situations where this pattern is the right tool. */
  whenToUse: string[];
  /** Key ideas to understand before solving problems in this pattern. */
  importantConcepts: string[];
  commonApproaches: string[];
  commonMistakes: string[];
  difficultyLevel: SkillLevel;
  sortOrder: number;
  tags: string[];
}

export interface DSAQuestion {
  id: string;
  slug: string;
  title: string;
  externalUrl: string;
  platform: Platform;
  difficulty: Difficulty;
  editorialNote: string;
  patternSlugs: string[];
  recommendedOrder: number;
}

export interface Technology {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: "Languages" | "Frontend" | "Backend" | "Data & Systems" | "DevOps & Tools";
  sortOrder: number;
  iconName: string;
  colorClass: string;
  tagline: string;
}

export interface LearningResource {
  id: string;
  slug: string;
  title: string;
  url: string;
  technologySlug: string;
  resourceType: "Documentation" | "YouTube" | "Guide" | "Interactive" | "Article";
  provider: string;
  level: SkillLevel;
  pricingCategory: "Free";
  description: string;
  verificationStatus: "Verified Official" | "Curated Resource";
  lastVerifiedAt: string;
}

export interface PaidCourse {
  id: string;
  slug: string;
  title: string;
  technologySlug: string;
  provider: string;
  instructor: string;
  topicCoverage: string[];
  level: SkillLevel;
  pricingCategory: "Paid" | "Subscription";
  officialUrl: string;
}

export interface InterviewQuestion {
  id: string;
  slug: string;
  title: string;
  technologySlug: string;
  topic: string;
  difficulty: Difficulty;
  explanation: string;
  codeExample?: string;
  outputPrediction?: string;
  keyTakeaways: string[];
  relatedQuestionSlugs?: string[];
}

export interface ProjectMilestone {
  /** Stable id, `${slug}-m${position}`. Progress rows reference it, so never renumber. */
  id: string;
  phase: string;
  title: string;
  tasks: string[];
}

export type ProjectLabCategory =
  | "Frontend"
  | "Backend"
  | "Full-stack"
  | "Database"
  | "Cloud"
  | "Developer tools"
  | "SaaS";

export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: SkillLevel;
  /** Original technology track. Kept for existing filters and links. */
  category: "JavaScript" | "TypeScript" | "React" | "Next.js" | "Node.js" | "Full Stack" | "AI Applications" | "Cloud" | "Database" | "SaaS" | "Backend";
  /** Project Lab category shown in the filter. */
  labCategory: ProjectLabCategory;
  /** Slugs of technologies that have a /developer page. */
  technologySlugs: string[];
  /** Display names of the recommended tech stack. */
  techStack: string[];
  /** Problem statement. */
  problemSolved: string;
  coreFeatures: string[];
  milestones: ProjectMilestone[];
  /** Learning objectives. */
  skillsLearned: string[];
  /** Optional advanced features. */
  stretchGoals: string[];
  expectedOutcome: string;
  deploymentChecklist: string[];
  referenceLinks: { title: string; url: string }[];
}

/** Project as written in src/data/projects.ts. Milestone ids are derived from the slug. */
export type ProjectInput = Omit<Project, "milestones"> & {
  milestones: Omit<ProjectMilestone, "id">[];
};

export interface RoadmapStage {
  stage: number;
  title: string;
  description: string;
  duration: string;
  focusItems: string[];
  targetPatterns?: string[];
  targetTechnologies?: string[];
  targetProjects?: string[];
}

export interface Roadmap {
  id: string;
  slug: string;
  title: string;
  targetRole: string;
  summary: string;
  estimatedDuration: string;
  stages: RoadmapStage[];
}

export interface SearchResultItem {
  id: string;
  type: "pattern" | "question" | "technology" | "interview" | "project" | "roadmap";
  title: string;
  subtitle: string;
  url: string;
  badge?: string;
  badgeColor?: string;
}

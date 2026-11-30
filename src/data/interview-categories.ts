export interface InterviewCategory {
  /** Matches InterviewQuestion.technologySlug (the URL segment). */
  slug: string;
  name: string;
  /** Other technologySlug values that belong to this category. */
  aliases?: string[];
}

export const INTERVIEW_CATEGORIES: InterviewCategory[] = [
  { slug: "java", name: "Java" },
  { slug: "javascript", name: "JavaScript" },
  { slug: "typescript", name: "TypeScript" },
  { slug: "react", name: "React" },
  { slug: "nextjs", name: "Next.js" },
  { slug: "nodejs", name: "Node.js" },
  { slug: "express", name: "Express" },
  { slug: "python", name: "Python" },
  { slug: "fastapi", name: "FastAPI" },
  { slug: "sql", name: "SQL", aliases: ["postgresql"] },
  { slug: "dbms", name: "DBMS" },
  { slug: "operating-systems", name: "Operating Systems" },
  { slug: "computer-networks", name: "Computer Networks" },
  { slug: "oop", name: "OOP" },
  { slug: "system-design", name: "System Design" },
  { slug: "rest-apis", name: "REST APIs" },
  { slug: "authentication", name: "Authentication" },
  { slug: "hr", name: "HR Questions" }
];

export function getInterviewCategorySlug(technologySlug: string): string {
  const match = INTERVIEW_CATEGORIES.find(
    c => c.slug === technologySlug || c.aliases?.includes(technologySlug)
  );
  return match ? match.slug : technologySlug;
}

export function getInterviewCategoryName(technologySlug: string): string {
  const slug = getInterviewCategorySlug(technologySlug);
  return INTERVIEW_CATEGORIES.find(c => c.slug === slug)?.name ?? technologySlug;
}

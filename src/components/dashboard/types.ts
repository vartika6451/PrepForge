export interface DashboardTask {
  id: string;
  title: string;
  description?: string;
  category: string;
  is_completed: boolean;
  estimated_minutes?: number;
  question_difficulty?: string;
  question_url?: string;
  question_platform?: string;
}

export interface RoadmapProgressSummary {
  roadmapId: string;
  slug: string;
  title: string;
  completed: number;
  total: number;
  percent: number;
}

export interface RecentResource {
  key: string;
  title: string;
  subtitle: string;
  href: string;
  at: string;
}

export interface DashboardData {
  user: { name: string };
  profile: { target_role?: string; daily_study_hours?: number; target_date?: string | null };
  today: {
    date: string;
    displayDate: string;
    tasks: DashboardTask[];
    completedCount: number;
    totalCount: number;
  };
  stats: {
    completionPercentage: number;
    totalTasks: number;
    completedTasks: number;
    currentStreak: number;
    longestStreak: number;
    totalStudyMinutes: number;
    dsa: { solved: number; total: number; easy: number; medium: number; hard: number };
  };
  dailyGoal: { studyMinutesToday: number; goalMinutes: number; tasksCompleted: number; tasksTotal: number };
  weeklyChartData: { date: string; day: string; active: boolean; tasks: number; studyMinutes: number; dsa: number }[];
  upcomingRevisions: { id: string; title: string; scheduled_date: string; type: string }[];
  upcomingTasks: { id: string; title: string; category: string; due_date: string; estimated_minutes?: number }[];
  roadmaps: {
    roadmaps: RoadmapProgressSummary[];
    topicsCompleted: number;
    topicsTotal: number;
    next: { roadmapSlug: string; roadmapTitle: string; topicTitle: string } | null;
  };
  interview: { revised: number; total: number; percent: number };
  projects: {
    total: number;
    saved: number;
    inProgress: number;
    completed: number;
    active: { slug: string; title: string; percent: number }[];
  };
  recentResources: RecentResource[];
  continueLearning: {
    nextTopic: { roadmapSlug: string; roadmapTitle: string; topicTitle: string } | null;
    activeProjects: { slug: string; title: string; percent: number }[];
  };
  daysUntilInterview: number | null;
}

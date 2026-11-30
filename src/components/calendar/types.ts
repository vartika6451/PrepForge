export interface CalendarTask {
  id: string;
  title: string;
  description: string | null;
  category: string;
  priority: string;
  estimated_minutes: number | null;
  /** Date of this occurrence (YYYY-MM-DD). */
  due_date: string;
  is_completed: boolean;
  repeat_days: string[] | null;
  is_recurring: boolean;
  /** Computed later occurrence of a recurring task. */
  is_occurrence: boolean;
  is_missed: boolean;
}

export interface CalendarDay {
  date: string;
  isToday: boolean;
  status: string;
  planned: number;
  completed: number;
  remaining: number;
  missed: number;
  completionRate: number;
  studyMinutes: number;
  dsaSolved: number;
  tasks: CalendarTask[];
  reflectionNotes: string;
}

export interface CalendarSummary {
  totalPlanned: number;
  totalCompleted: number;
  totalMissed: number;
  totalStudyMinutes: number;
  totalDsaSolved: number;
  overallCompletionRate: number;
  byCategory: Record<string, { planned: number; completed: number }>;
}

export interface CalendarData {
  startDate: string;
  endDate: string;
  /** Today in the user's timezone. */
  today: string;
  summary: CalendarSummary;
  days: Record<string, CalendarDay>;
}

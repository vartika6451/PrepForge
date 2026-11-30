import { Clock, Code2, Flame, Target } from "lucide-react";
import type { DashboardData } from "./types";
import { ProgressBar } from "./ProgressBar";

interface SummaryCardsProps {
  stats: DashboardData["stats"];
  dailyGoal: DashboardData["dailyGoal"];
}

const CARD = "p-5 rounded-card border border-border bg-surface shadow-card";
const ICON = "w-12 h-12 rounded-xl bg-surface-secondary border border-border flex items-center justify-center flex-shrink-0";

function formatMinutes(total: number): string {
  return `${Math.floor(total / 60)}h ${total % 60}m`;
}

/** Streak, daily goal, DSA count and total study time. */
export function SummaryCards({ stats, dailyGoal }: SummaryCardsProps) {
  const goalPercent =
    dailyGoal.goalMinutes > 0 ? Math.min(100, Math.round((dailyGoal.studyMinutesToday / dailyGoal.goalMinutes) * 100)) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className={`${CARD} flex items-center gap-4`}>
        <div className={`${ICON} bg-accent text-accent-text`}>
          <Flame className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <div className="text-xs text-body font-medium">Current streak</div>
          <div className="text-2xl font-black text-heading tabular-nums mt-0.5">
            {stats.currentStreak} <span className="text-xs font-normal text-body font-sans">{stats.currentStreak === 1 ? "day" : "days"}</span>
          </div>
          <div className="text-[11px] text-body mt-0.5">Longest: {stats.longestStreak} {stats.longestStreak === 1 ? "day" : "days"}</div>
        </div>
      </div>

      <div className={CARD}>
        <div className="flex items-center gap-2 text-xs text-body font-medium">
          <Target className="w-4 h-4 text-accent-hover" aria-hidden="true" />
          <span>Daily goal</span>
        </div>
        {dailyGoal.goalMinutes > 0 ? (
          <>
            <div className="text-2xl font-black text-heading tabular-nums mt-1">
              {formatMinutes(dailyGoal.studyMinutesToday)}
              <span className="text-xs font-normal text-body font-sans"> of {formatMinutes(dailyGoal.goalMinutes)}</span>
            </div>
            <div className="mt-2">
              <ProgressBar percent={goalPercent} label="Study time goal for today" />
            </div>
          </>
        ) : (
          <div className="text-xs text-body mt-2">Set a daily study goal in settings to track it here.</div>
        )}
        <div className="text-[11px] text-body mt-2">
          Tasks today: {dailyGoal.tasksCompleted} of {dailyGoal.tasksTotal}
        </div>
      </div>

      <div className={`${CARD} flex items-center gap-4`}>
        <div className={`${ICON} text-status-info`}>
          <Code2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <div className="text-xs text-body font-medium">DSA problems</div>
          <div className="text-2xl font-black text-heading tabular-nums mt-0.5">
            {stats.dsa.solved} <span className="text-xs font-normal text-body font-sans">of {stats.dsa.total}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] tabular-nums mt-0.5">
            <span className="text-status-success">E: {stats.dsa.easy}</span>
            <span className="text-status-warning">M: {stats.dsa.medium}</span>
            <span className="text-status-danger">H: {stats.dsa.hard}</span>
          </div>
        </div>
      </div>

      <div className={`${CARD} flex items-center gap-4`}>
        <div className={`${ICON} text-accent-hover`}>
          <Clock className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <div className="text-xs text-body font-medium">Total study time</div>
          <div className="text-2xl font-black text-heading tabular-nums mt-0.5">{formatMinutes(stats.totalStudyMinutes)}</div>
          <div className="text-[11px] text-body mt-0.5">
            {stats.completedTasks} of {stats.totalTasks} tasks done
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { EmptyState } from "@/components/ui/EmptyState";

export interface WeeklyActivityPoint {
  date: string;
  day: string;
  tasks: number;
  dsa: number;
  minutes: number;
}

export interface MonthlyConsistencyPoint {
  month: string;
  activeDays: number;
  elapsedDays: number;
  percent: number;
}

export interface DistributionPoint {
  key: string;
  label: string;
  count: number;
  percent: number;
}

interface AnalyticsChartsProps {
  weekly: WeeklyActivityPoint[];
  monthly: MonthlyConsistencyPoint[];
  distribution: DistributionPoint[];
}

const SLICE_COLORS = [
  "var(--color-accent)",
  "var(--color-status-info)",
  "var(--color-status-success)",
  "var(--color-status-warning)",
  "var(--color-accent-muted)"
];

const TOOLTIP_STYLE = {
  background: "var(--color-surface)",
  border: "1px solid var(--color-border)",
  borderRadius: 8,
  color: "var(--color-heading)",
  fontSize: 12
};

function monthLabel(month: string): string {
  const [year, m] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
}

function ChartCard({ title, summary, children }: { title: string; summary: string; children: React.ReactNode }) {
  return (
    <section className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-4">
      <h2 className="text-sm font-bold text-heading">{title}</h2>
      <div role="img" aria-label={`${title}. ${summary}`} className="h-56 w-full">
        {children}
      </div>
    </section>
  );
}

/** recharts panels for the analytics page. Load with next/dynamic (ssr: false). */
export default function AnalyticsCharts({ weekly, monthly, distribution }: AnalyticsChartsProps) {
  const weeklyTotal = weekly.reduce((sum, d) => sum + d.tasks + d.dsa, 0);
  const monthlyData = monthly.map(m => ({ ...m, label: monthLabel(m.month) }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <ChartCard
        title="Weekly activity"
        summary={`${weeklyTotal} tasks and DSA problems completed in the last 7 days.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weekly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: "var(--color-body)", fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fill: "var(--color-body)", fontSize: 11 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "var(--color-surface-secondary)" }} />
            <Bar dataKey="tasks" name="Tasks" stackId="a" fill="var(--color-accent)" />
            <Bar dataKey="dsa" name="DSA solved" stackId="a" fill="var(--color-status-info)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Monthly consistency"
        summary={monthly.map(m => `${monthLabel(m.month)} ${m.percent}%`).join(", ")}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: "var(--color-body)", fontSize: 11 }} />
            <YAxis domain={[0, 100]} unit="%" tick={{ fill: "var(--color-body)", fontSize: 11 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "var(--color-surface-secondary)" }} />
            <Bar dataKey="percent" name="Active days (%)" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="lg:col-span-2">
        {distribution.length === 0 ? (
          <EmptyState
            title="No learning distribution yet"
            description="Solve questions, revise interview questions, complete roadmap topics or projects to see how your effort is split."
          />
        ) : (
          <>
            <ChartCard
              title="Learning distribution"
              summary={distribution.map(d => `${d.label} ${d.percent}%`).join(", ")}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={distribution} dataKey="count" nameKey="label" innerRadius={50} outerRadius={85} stroke="var(--color-surface)">
                    {distribution.map((slice, i) => (
                      <Cell key={slice.key} fill={SLICE_COLORS[i % SLICE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-body">
              {distribution.map((slice, i) => (
                <li key={slice.key} className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 rounded-sm"
                    style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }}
                  />
                  <span>
                    {slice.label}: {slice.count} ({slice.percent}%)
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

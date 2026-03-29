import { useMemo } from "react";
import { Flame, Target, TrendingUp, Calendar } from "lucide-react";
import {
  type ReviewLog,
  getStatsForPeriod,
  getDailyReviewCounts,
  getCurrentStreak,
} from "@/lib/flashcards";

interface Props {
  reviewLog: ReviewLog[];
  totalCards: number;
}

export default function StatsView({ reviewLog, totalCards }: Props) {
  const streak = useMemo(() => getCurrentStreak(reviewLog), [reviewLog]);
  const todayStats = useMemo(() => getStatsForPeriod(reviewLog, 1), [reviewLog]);
  const weekStats = useMemo(() => getStatsForPeriod(reviewLog, 7), [reviewLog]);
  const allTimeStats = useMemo(() => getStatsForPeriod(reviewLog, 90), [reviewLog]);
  const dailyCounts = useMemo(() => getDailyReviewCounts(reviewLog, 14), [reviewLog]);
  const maxCount = Math.max(...dailyCounts.map((d) => d.count), 1);

  return (
    <div className="space-y-4 animate-fade-in pb-4">
      {/* Top stat cards */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<Flame size={20} />}
          label="Streak"
          value={`${streak}`}
          sub={streak === 1 ? "day" : "days"}
          accent
        />
        <StatCard
          icon={<Target size={20} />}
          label="Today"
          value={`${todayStats.total}`}
          sub="cards studied"
        />
        <StatCard
          icon={<TrendingUp size={20} />}
          label="Success Rate"
          value={`${weekStats.successRate}%`}
          sub="last 7 days"
        />
        <StatCard
          icon={<Calendar size={20} />}
          label="Total Reviews"
          value={`${allTimeStats.total}`}
          sub="all time"
        />
      </div>

      {/* Activity chart */}
      <div className="liquid-glass-subtle rounded-2xl p-4 space-y-3">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Last 14 Days</h3>
        <div className="flex items-end gap-1.5 h-24">
          {dailyCounts.map((day) => {
            const height = day.count > 0 ? Math.max(8, (day.count / maxCount) * 100) : 4;
            const isToday = day.date === new Date().toISOString().split("T")[0];
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-lg transition-all ${
                    day.count > 0 ? (isToday ? "bg-primary" : "bg-primary/50") : "bg-muted/50"
                  }`}
                  style={{ height: `${height}%`, minHeight: day.count > 0 ? "8px" : "3px" }}
                />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[9px] text-muted-foreground">
          <span>{formatShortDate(dailyCounts[0]?.date)}</span>
          <span>Today</span>
        </div>
      </div>

      {/* Difficulty breakdown */}
      <div className="liquid-glass-subtle rounded-2xl p-4 space-y-3">
        <h3 className="text-xs uppercase tracking-wider text-muted-foreground">This Week's Breakdown</h3>
        {weekStats.total > 0 ? (
          <>
            <div className="flex rounded-xl overflow-hidden h-3">
              {weekStats.easy > 0 && (
                <div
                  className="bg-success transition-all"
                  style={{ width: `${(weekStats.easy / weekStats.total) * 100}%` }}
                />
              )}
              {weekStats.medium > 0 && (
                <div
                  className="bg-warning transition-all"
                  style={{ width: `${(weekStats.medium / weekStats.total) * 100}%` }}
                />
              )}
              {weekStats.hard > 0 && (
                <div
                  className="bg-hard transition-all"
                  style={{ width: `${(weekStats.hard / weekStats.total) * 100}%` }}
                />
              )}
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-success">Easy {weekStats.easy}</span>
              <span className="text-warning">Medium {weekStats.medium}</span>
              <span className="text-hard">Hard {weekStats.hard}</span>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No reviews this week yet</p>
        )}
      </div>

      {/* Library summary */}
      <div className="liquid-glass-subtle rounded-2xl p-4">
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Library</span>
          <span className="text-sm font-semibold text-foreground">{totalCards} cards</span>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <div className="liquid-glass-subtle rounded-2xl p-4 space-y-2">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accent ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
        {icon}
      </div>
      <div>
        <p className={`text-2xl font-bold tabular-nums ${accent ? "text-primary" : "text-foreground"}`}>{value}</p>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{sub}</p>
      </div>
    </div>
  );
}

function formatShortDate(dateStr?: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

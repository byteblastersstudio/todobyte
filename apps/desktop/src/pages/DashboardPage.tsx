import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  CheckCircle2,
  Clock3,
  ListTodo,
  AlertTriangle,
  Flame,
  Target,
  CalendarCheck2,
  TrendingUp,
} from "lucide-react";
import { useTasks } from "@/hooks/useTasks";
import { useProjects } from "@/hooks/useProjects";
import { StatCard } from "@/components/dashboard/StatCard";
import { ScoreGauge } from "@/components/dashboard/ScoreGauge";
import { TodayTasks } from "@/components/dashboard/TodayTasks";
import { GlobalSearch } from "@/components/dashboard/GlobalSearch";
import {
  computeEfficiency,
  computeStatusSlices,
  computeLast7Days,
  getTodayTasks,
} from "@/lib/analytics";

export default function DashboardPage() {
  const { data: tasks = [], isLoading } = useTasks();
  const { data: projects = [] } = useProjects();

  const stats = computeEfficiency(tasks);
  const slices = computeStatusSlices(stats);
  const last7 = computeLast7Days(tasks);
  const todayTasks = getTodayTasks(tasks);

  const efficiencyLabel =
    stats.efficiencyScore >= 80
      ? "Excellent"
      : stats.efficiencyScore >= 60
        ? "Good"
        : stats.efficiencyScore >= 40
          ? "Average"
          : "Needs Work";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Page header */}
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Dashboard
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Centered search bar */}
      <GlobalSearch tasks={tasks} projects={projects} />

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          sub="all time"
          icon={<ListTodo size={16} className="text-gray-500" />}
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          sub={`${stats.completionRate}% completion rate`}
          accent="text-green-600 dark:text-green-400"
          icon={<CheckCircle2 size={16} className="text-green-500" />}
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          sub="currently active"
          accent="text-brand-600 dark:text-brand-400"
          icon={<Clock3 size={16} className="text-brand-500" />}
        />
        <StatCard
          label="Overdue"
          value={stats.pendingOverdue}
          sub="past due, not done"
          accent={
            stats.pendingOverdue > 0
              ? "text-red-600 dark:text-red-400"
              : "text-gray-900 dark:text-gray-100"
          }
          icon={
            <AlertTriangle
              size={16}
              className={
                stats.pendingOverdue > 0 ? "text-red-500" : "text-gray-400"
              }
            />
          }
        />
      </div>

      {/* ── Main Content Row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Left: Today's Tasks */}
        <div className="xl:col-span-1">
          <TodayTasks tasks={todayTasks} projects={projects} />
        </div>

        {/* Centre: Status Breakdown Donut */}
        <div className="bg-white dark:bg-surface-dark-muted rounded-card shadow-card border border-surface-subtle dark:border-surface-dark-subtle p-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Task Breakdown
          </h3>
          {slices.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={slices}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {slices.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--tooltip-bg, #fff)",
                    border: "1px solid #e9ecef",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-xs text-gray-400">
              No tasks yet
            </div>
          )}
        </div>

        {/* Right: Score Gauges */}
        <div className="bg-white dark:bg-surface-dark-muted rounded-card shadow-card border border-surface-subtle dark:border-surface-dark-subtle p-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
            Performance
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Overall rating:{" "}
            <span className="font-semibold text-brand-500">
              {efficiencyLabel}
            </span>
          </p>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <ScoreGauge
              label="Efficiency Score"
              score={stats.efficiencyScore}
              color="brand"
            />
            <ScoreGauge
              label="Seriousness Score"
              score={stats.seriousnessScore}
              color="green"
            />
            <ScoreGauge
              label="On-Time Rate"
              score={stats.onTimeRate}
              color="amber"
            />
            <ScoreGauge
              label="Completion Rate"
              score={stats.completionRate}
              color={
                stats.completionRate >= 70
                  ? "green"
                  : stats.completionRate >= 40
                    ? "amber"
                    : "red"
              }
            />
          </div>

          {/* Streak + avg */}
          <div className="flex items-center justify-around pt-3 border-t border-surface-subtle dark:border-surface-dark-subtle">
            <div className="flex items-center gap-1.5 text-xs">
              <Flame size={14} className="text-orange-400" />
              <span className="text-gray-500">Streak</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {stats.streak}d
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <CalendarCheck2 size={14} className="text-brand-400" />
              <span className="text-gray-500">Avg. complete</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {stats.avgDaysToComplete}d
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <Target size={14} className="text-green-400" />
              <span className="text-gray-500">On time</span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {stats.onTimeRate}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── 7-Day Activity Bar Chart ── */}
      <div className="bg-white dark:bg-surface-dark-muted rounded-card shadow-card border border-surface-subtle dark:border-surface-dark-subtle p-4">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={15} className="text-brand-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            7-Day Activity
          </h3>
          <span className="text-xs text-gray-400 ml-auto">
            Tasks added vs completed per day
          </span>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={last7} barGap={4} barCategoryGap="30%">
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#9ca3af" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              allowDecimals={false}
              width={24}
            />
            <Tooltip
              cursor={{ fill: "rgba(0,0,0,0.04)" }}
              contentStyle={{
                background: "#fff",
                border: "1px solid #e9ecef",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 12 }}
            />
            <Bar
              dataKey="added"
              name="Added"
              fill="#c7d7ff"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="completed"
              name="Completed"
              fill="#3b6eff"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── On-time vs Late Breakdown ── */}
      {stats.completed > 0 && (
        <div className="bg-white dark:bg-surface-dark-muted rounded-card shadow-card border border-surface-subtle dark:border-surface-dark-subtle p-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
            Completion Accuracy
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Of {stats.completed} completed tasks — how many finished on time vs
            late
          </p>

          {/* On-time progress bar */}
          <div className="flex flex-col gap-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-green-600 font-medium">✓ On Time</span>
                <span className="text-gray-500">{stats.onTimeRate}%</span>
              </div>
              <div className="w-full h-2.5 bg-surface-subtle dark:bg-surface-dark-subtle rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-400 rounded-full transition-all duration-500"
                  style={{ width: `${stats.onTimeRate}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-red-500 font-medium">✗ Late</span>
                <span className="text-gray-500">{100 - stats.onTimeRate}%</span>
              </div>
              <div className="w-full h-2.5 bg-surface-subtle dark:bg-surface-dark-subtle rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-400 rounded-full transition-all duration-500"
                  style={{ width: `${100 - stats.onTimeRate}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-amber-500 font-medium">
                  ⚠ Pending Overdue
                </span>
                <span className="text-gray-500">
                  {stats.pendingOverdue} task
                  {stats.pendingOverdue !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="w-full h-2.5 bg-surface-subtle dark:bg-surface-dark-subtle rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-500"
                  style={{
                    width:
                      stats.total > 0
                        ? `${(stats.pendingOverdue / stats.total) * 100}%`
                        : "0%",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

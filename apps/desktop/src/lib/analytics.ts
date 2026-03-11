import type { Task } from "@todobyte/types";

export interface DailyPoint {
  date: string; // "Mon", "Tue", ...
  completed: number;
  added: number;
}

export interface EfficiencyStats {
  total: number;
  completed: number;
  inProgress: number;
  todo: number;
  completionRate: number; // % of non-deleted tasks completed
  onTimeRate: number; // % of completed tasks done before due date
  overdueCount: number; // completed but late
  pendingOverdue: number; // not done, past due
  avgDaysToComplete: number; // mean days from created→completed
  efficiencyScore: number; // composite 0-100
  seriousnessScore: number; // streak + on-time weight
  streak: number; // consecutive days with at least 1 completion
}

export interface StatusSlice {
  name: string;
  value: number;
  fill: string;
}

export function computeEfficiency(tasks: Task[]): EfficiencyStats {
  const live = tasks.filter((t) => !t.deletedAt);
  const total = live.length;
  const completed = live.filter((t) => t.status === "done");
  const inProgress = live.filter((t) => t.status === "in_progress").length;
  const todo = live.filter((t) => t.status === "todo").length;

  const completionRate =
    total > 0 ? Math.round((completed.length / total) * 100) : 0;

  // On-time: completed before or on dueDate
  const withDue = completed.filter((t) => t.dueDate && t.completedAt);
  const onTime = withDue.filter(
    (t) => new Date(t.completedAt!) <= new Date(t.dueDate!),
  );
  const onTimeRate =
    withDue.length > 0
      ? Math.round((onTime.length / withDue.length) * 100)
      : 100;

  const overdueCount = withDue.length - onTime.length;

  const now = new Date();
  const pendingOverdue = live.filter(
    (t) => t.status !== "done" && t.dueDate && new Date(t.dueDate) < now,
  ).length;

  // Average days to complete
  const durations = completed
    .filter((t) => t.completedAt)
    .map((t) => {
      const ms =
        new Date(t.completedAt!).getTime() - new Date(t.createdAt).getTime();
      return ms / (1000 * 60 * 60 * 24);
    });
  const avgDaysToComplete =
    durations.length > 0
      ? Math.round(
          (durations.reduce((s, v) => s + v, 0) / durations.length) * 10,
        ) / 10
      : 0;

  // Streak: consecutive days (up to today) that had at least 1 completion
  const completedDates = new Set(
    completed
      .filter((t) => t.completedAt)
      .map((t) => t.completedAt!.slice(0, 10)),
  );
  let streak = 0;
  const day = new Date();
  for (let i = 0; i < 365; i++) {
    const key = day.toISOString().slice(0, 10);
    if (completedDates.has(key)) {
      streak++;
    } else if (i > 0) {
      break;
    }
    day.setDate(day.getDate() - 1);
  }

  // Efficiency score (0-100): weighted composite
  const efficiencyScore = Math.min(
    100,
    Math.round(
      completionRate * 0.5 + onTimeRate * 0.4 + Math.min(streak * 5, 10) * 1,
    ),
  );

  // Seriousness score: penalises pending overdue tasks
  const penaltyPer = total > 0 ? (pendingOverdue / total) * 40 : 0;
  const seriousnessScore = Math.max(
    0,
    Math.min(100, efficiencyScore - penaltyPer),
  );

  return {
    total,
    completed: completed.length,
    inProgress,
    todo,
    completionRate,
    onTimeRate,
    overdueCount,
    pendingOverdue,
    avgDaysToComplete,
    efficiencyScore: Math.round(efficiencyScore),
    seriousnessScore: Math.round(seriousnessScore),
    streak,
  };
}

export function computeStatusSlices(stats: EfficiencyStats): StatusSlice[] {
  return [
    { name: "Done", value: stats.completed, fill: "#22c55e" },
    { name: "In Progress", value: stats.inProgress, fill: "#3b6eff" },
    { name: "To Do", value: stats.todo, fill: "#9ca3af" },
  ].filter((s) => s.value > 0);
}

export function computeLast7Days(tasks: Task[]): DailyPoint[] {
  const points: DailyPoint[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });

    points.push({
      date: label,
      completed: tasks.filter(
        (t) => t.completedAt && t.completedAt.slice(0, 10) === key,
      ).length,
      added: tasks.filter((t) => t.createdAt.slice(0, 10) === key).length,
    });
  }
  return points;
}

export function getTodayTasks(tasks: Task[]): Task[] {
  const today = new Date().toISOString().slice(0, 10);
  return tasks.filter(
    (t) =>
      !t.deletedAt &&
      (t.dueDate?.slice(0, 10) === today || t.createdAt.slice(0, 10) === today),
  );
}

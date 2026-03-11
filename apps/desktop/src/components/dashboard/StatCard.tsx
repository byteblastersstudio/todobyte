import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  sub?: string;
  accent?: string; // tailwind text color class
  bg?: string; // tailwind bg class
  icon: React.ReactNode;
}

export function StatCard({
  label,
  value,
  sub,
  accent = "text-gray-900 dark:text-gray-100",
  bg = "bg-white dark:bg-surface-dark-muted",
  icon,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-card shadow-card p-4 flex items-start gap-3 border border-surface-subtle dark:border-surface-dark-subtle",
        bg,
      )}
    >
      <div className="p-2 rounded-lg bg-surface-muted dark:bg-surface-dark-subtle shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {label}
        </p>
        <p className={cn("text-2xl font-bold leading-tight mt-0.5", accent)}>
          {value}
        </p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

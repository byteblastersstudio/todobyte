import { cn } from "@/lib/utils";

interface ScoreGaugeProps {
  label: string;
  score: number; // 0–100
  color: string; // tailwind stroke/fill token
  size?: number;
}

export function ScoreGauge({
  label,
  score,
  color,
  size = 96,
}: ScoreGaugeProps) {
  const r = 38;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;

  const strokeClass: Record<string, string> = {
    brand: "stroke-brand-500",
    green: "stroke-green-500",
    amber: "stroke-amber-500",
    red: "stroke-red-500",
  };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox="0 0 96 96">
        {/* Track */}
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          className="stroke-surface-subtle dark:stroke-surface-dark-subtle"
          strokeWidth="8"
        />
        {/* Progress */}
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          className={cn(strokeClass[color] ?? "stroke-brand-500")}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circ}`}
          transform="rotate(-90 48 48)"
          style={{ transition: "stroke-dasharray 0.5s ease" }}
        />
        {/* Value */}
        <text
          x="48"
          y="48"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-gray-900 dark:fill-gray-100"
          style={{
            fontSize: 18,
            fontWeight: 700,
            fontFamily: "Inter, sans-serif",
          }}
        >
          {score}
        </text>
      </svg>
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400 text-center">
        {label}
      </span>
    </div>
  );
}

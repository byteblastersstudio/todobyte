import { Sun, Moon, Monitor, Check } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

type ThemeOption = {
  value: "light" | "dark" | "system";
  label: string;
  description: string;
  icon: React.ReactNode;
  preview: React.ReactNode;
};

const options: ThemeOption[] = [
  {
    value: "light",
    label: "Light",
    description: "Clean white interface",
    icon: <Sun size={18} className="text-amber-500" />,
    preview: (
      <div className="w-full h-16 rounded-lg bg-white border border-gray-200 overflow-hidden flex flex-col">
        <div className="h-4 bg-gray-100 border-b border-gray-200 flex items-center px-2 gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
          <div className="w-8 h-1.5 rounded bg-gray-200" />
        </div>
        <div className="flex-1 p-2 flex gap-1.5">
          <div className="w-10 bg-gray-100 rounded" />
          <div className="flex-1 flex flex-col gap-1 pt-0.5">
            <div className="w-12 h-1.5 rounded bg-gray-200" />
            <div className="w-8 h-1.5 rounded bg-gray-100" />
          </div>
        </div>
      </div>
    ),
  },
  {
    value: "dark",
    label: "Dark",
    description: "Easy on the eyes",
    icon: <Moon size={18} className="text-brand-400" />,
    preview: (
      <div className="w-full h-16 rounded-lg bg-[#1a1b1e] border border-[#2c2e33] overflow-hidden flex flex-col">
        <div className="h-4 bg-[#25262b] border-b border-[#2c2e33] flex items-center px-2 gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-[#444]" />
          <div className="w-8 h-1.5 rounded bg-[#333]" />
        </div>
        <div className="flex-1 p-2 flex gap-1.5">
          <div className="w-10 bg-[#25262b] rounded" />
          <div className="flex-1 flex flex-col gap-1 pt-0.5">
            <div className="w-12 h-1.5 rounded bg-[#333]" />
            <div className="w-8 h-1.5 rounded bg-[#2c2e33]" />
          </div>
        </div>
      </div>
    ),
  },
  {
    value: "system",
    label: "System",
    description: "Follows your OS setting",
    icon: <Monitor size={18} className="text-gray-500" />,
    preview: (
      <div className="w-full h-16 rounded-lg border border-gray-200 dark:border-[#2c2e33] overflow-hidden flex flex-col bg-gradient-to-r from-white to-[#1a1b1e]">
        <div className="h-4 border-b border-gray-200 dark:border-[#2c2e33] flex items-center px-2 gap-1 bg-gradient-to-r from-gray-100 to-[#25262b]">
          <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
        </div>
        <div className="flex-1 p-2 flex gap-1.5">
          <div className="w-10 rounded bg-gradient-to-r from-gray-100 to-[#25262b]" />
        </div>
      </div>
    ),
  },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Settings
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Manage your preferences
        </p>
      </div>

      {/* Theme section */}
      <div className="bg-white dark:bg-surface-dark-muted rounded-card shadow-card border border-surface-subtle dark:border-surface-dark-subtle p-5">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
          Appearance
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          Choose how TodoByte looks to you
        </p>

        <div className="grid grid-cols-3 gap-3">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              className={cn(
                "flex flex-col gap-2 p-3 rounded-xl border-2 text-left transition-all",
                theme === opt.value
                  ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20"
                  : "border-surface-subtle dark:border-surface-dark-subtle hover:border-brand-200 dark:hover:border-brand-700",
              )}
            >
              {/* Preview */}
              {opt.preview}

              {/* Label row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {opt.icon}
                  <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                    {opt.label}
                  </span>
                </div>
                {theme === opt.value && (
                  <Check size={13} className="text-brand-500 shrink-0" />
                )}
              </div>
              <p className="text-xs text-gray-400">{opt.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* App info */}
      <div className="mt-4 bg-white dark:bg-surface-dark-muted rounded-card shadow-card border border-surface-subtle dark:border-surface-dark-subtle p-5">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
          About
        </h2>
        <div className="flex flex-col gap-2 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex justify-between">
            <span>App</span>
            <span className="text-gray-700 dark:text-gray-300 font-medium">
              TodoByte
            </span>
          </div>
          <div className="flex justify-between">
            <span>Version</span>
            <span className="text-gray-700 dark:text-gray-300 font-medium">
              0.1.0
            </span>
          </div>
          <div className="flex justify-between">
            <span>Platform</span>
            <span className="text-gray-700 dark:text-gray-300 font-medium">
              Windows Desktop (Tauri v2)
            </span>
          </div>
          <div className="flex justify-between">
            <span>Storage</span>
            <span className="text-gray-700 dark:text-gray-300 font-medium">
              Local SQLite
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

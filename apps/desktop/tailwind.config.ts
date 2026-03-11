/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f4ff",
          100: "#dce6ff",
          200: "#b9ccff",
          300: "#8fadff",
          400: "#618dff",
          500: "#3b6eff",
          600: "#1f4fe6",
          700: "#163bc0",
          800: "#16329b",
          900: "#172d79",
        },
        surface: {
          DEFAULT: "#ffffff",
          muted: "#f4f5f7",
          subtle: "#e9ecef",
          dark: "#1a1b1e",
          "dark-muted": "#25262b",
          "dark-subtle": "#2c2e33",
        },
        status: {
          todo: "#6b7280",
          in_progress: "#3b6eff",
          done: "#22c55e",
        },
        priority: {
          low: "#6b7280",
          medium: "#f59e0b",
          high: "#ef4444",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        "card-hover": "0 4px 12px 0 rgb(0 0 0 / 0.08)",
      },
    },
  },
  plugins: [],
};

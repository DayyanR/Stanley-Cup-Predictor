import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ice: {
          50: "#f0f7ff",
          100: "#e0efff",
          200: "#b9dcff",
          300: "#7cc0ff",
          400: "#36a3ff",
          500: "#0a84ff",
          600: "#0066dd",
          700: "#004fb3",
          800: "#003d8a",
          900: "#002d66",
        },
        rink: {
          dark: "#0a0e1a",
          mid: "#111827",
          light: "#1a2235",
          border: "#1e2d42",
        },
        gold: {
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        "rink-gradient": "linear-gradient(135deg, #0a0e1a 0%, #111827 50%, #0a0e1a 100%)",
        "ice-sheen": "linear-gradient(180deg, rgba(10,132,255,0.05) 0%, transparent 100%)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { opacity: "0", transform: "translateY(12px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
};

export default config;

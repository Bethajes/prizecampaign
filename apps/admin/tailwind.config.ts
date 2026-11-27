import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#05080f", 900: "#080f1e", 800: "#0d1529" },
        accent: { DEFAULT: "#3b82f6", light: "#60a5fa", dark: "#1d4ed8" },
        surface: { DEFAULT: "#111827", raised: "#1a2236", border: "#1e2d47" },
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
} satisfies Config;

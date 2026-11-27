import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette
        navy: {
          950: "#05080f",
          900: "#080f1e",
          800: "#0d1529",
          700: "#111c35",
          600: "#172240",
        },
        accent: {
          DEFAULT: "#3b82f6",
          light:   "#60a5fa",
          dark:    "#1d4ed8",
        },
        surface: {
          DEFAULT: "#111827",
          raised:  "#1a2236",
          border:  "#1e2d47",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        display: ["Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        "hero":    ["clamp(2.5rem, 6vw, 4.5rem)", { lineHeight: "1.05", letterSpacing: "-0.03em" }],
        "display": ["clamp(1.75rem, 4vw, 3rem)",  { lineHeight: "1.1",  letterSpacing: "-0.02em" }],
        "heading": ["clamp(1.25rem, 2.5vw, 1.75rem)", { lineHeight: "1.2" }],
      },
      animation: {
        "fade-up":    "fadeUp 0.5s ease forwards",
        "fade-in":    "fadeIn 0.4s ease forwards",
        "shimmer":    "shimmer 2s infinite",
        "pulse-slow": "pulse 3s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(20px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)",
        "hero-glow":
          "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(59,130,246,0.18) 0%, transparent 70%)",
        "card-shine":
          "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0) 60%)",
      },
      backgroundSize: {
        "grid": "40px 40px",
      },
      boxShadow: {
        "card":   "0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)",
        "card-lg":"0 4px 24px rgba(0,0,0,0.5), 0 1px 4px rgba(0,0,0,0.3)",
        "glow":   "0 0 32px rgba(59,130,246,0.25)",
        "inner-border": "inset 0 1px 0 rgba(255,255,255,0.06)",
      },
    },
  },
  plugins: [],
} satisfies Config;

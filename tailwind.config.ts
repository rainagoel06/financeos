import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#F6F1E7",
          50: "#FDFBF7",
          100: "#F6F1E7",
          200: "#EFE7D6",
          300: "#E5D9C0",
        },
        forest: {
          DEFAULT: "#1C3A2E",
          50: "#E8EEEB",
          100: "#CBDAD2",
          400: "#2F5745",
          500: "#1C3A2E",
          600: "#152C23",
          700: "#0F211A",
          900: "#0A1712",
        },
        burgundy: {
          DEFAULT: "#6E2036",
          50: "#F3E5E9",
          100: "#E3C0C9",
          400: "#8C2C48",
          500: "#6E2036",
          600: "#571929",
          700: "#3F121E",
        },
        sand: {
          DEFAULT: "#B8A88A",
        },
        ink: {
          DEFAULT: "#241F1B",
          muted: "#6B6155",
        },
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(36,31,27,0.04), 0 8px 24px -12px rgba(36,31,27,0.12)",
        cardHover: "0 4px 8px rgba(36,31,27,0.06), 0 16px 32px -12px rgba(36,31,27,0.18)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        popIn: {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.4s ease-out both",
        popIn: "popIn 0.2s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;

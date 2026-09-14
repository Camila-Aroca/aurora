import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ivory: "#FBF7F1",
        cream: "#F4EBDD",
        "warm-white": "#FAF6F0",
        "dusty-rose": "#D98495",
        "soft-rose": "#F3CED5",
        sage: "#8F9A63",
        "pale-sage": "#C8D0A4",
        lavender: "#DED1C2",
        "pale-lavender": "#FAEDEF",
        "plum-grey": "#4D1018",
        charcoal: "#241B1C",
        gold: "#DED1C2",
        sidebar: "#6F1623",
        burgundy: "#6F1623",
        "burgundy-dark": "#4D1018",
        arena: "#DED1C2",
        "text-muted": "#74686A",
      },
      fontFamily: {
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      fontFeatureSettings: {
        tabular: '"tnum"',
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        soft: "0 10px 30px -22px rgba(77, 16, 24, 0.28), 0 1px 2px rgba(77, 16, 24, 0.06)",
        card: "0 16px 42px -30px rgba(77, 16, 24, 0.32), 0 1px 3px rgba(77, 16, 24, 0.08)",
        lift: "0 24px 60px -34px rgba(77, 16, 24, 0.38)",
      },
      transitionDuration: {
        fast: "180ms",
        base: "250ms",
        slow: "400ms",
      },
      keyframes: {
        "sparkle-pop": {
          "0%": { transform: "scale(0.4)", opacity: "0" },
          "50%": { transform: "scale(1.15)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        sparkle: "sparkle-pop 600ms ease-out forwards",
        "fade-in": "fade-in 220ms ease-out forwards",
      },
    },
  },
  plugins: [],
} satisfies Config;

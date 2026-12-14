import type { Config } from "tailwindcss"

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg-rgb) / <alpha-value>)",
        band: "rgb(var(--band-rgb) / <alpha-value>)",
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        emerald: {
          900: "rgb(var(--emerald-900-rgb) / <alpha-value>)",
          700: "rgb(var(--emerald-700-rgb) / <alpha-value>)",
          500: "rgb(var(--emerald-500-rgb) / <alpha-value>)",
        },
        gold: "rgb(var(--gold-rgb) / <alpha-value>)",
        copper: "rgb(var(--copper-rgb) / <alpha-value>)",
        tan: "rgb(var(--tan-rgb) / <alpha-value>)",
        sage: "rgb(var(--sage-rgb) / <alpha-value>)",
        muted: "rgb(var(--muted-rgb) / <alpha-value>)",
      },
      fontFamily: {
        serif: ["Fraunces", "Georgia", "serif"],
        sans: ["DM Sans", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius-control)",
        control: "var(--radius-control)",
        card: "var(--radius-card)",
        media: "var(--radius-media)",
      },
    },
  },
  plugins: [],
} satisfies Config

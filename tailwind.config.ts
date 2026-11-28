import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",

        // ── Light Editorial Architectural Palette (Tono Claro) ──
        caliza: "#F7F4EE",
        travertino: "#EFEAE0",
        marfil: "#FCFBF8",
        lino: "#EAE3D6",
        tinta: "#161513",
        grafito: "#4E4A43",
        bronce: {
          DEFAULT: "#9A783C",
          dark: "#7D5E29",
          soft: "#B89552",
        },

        // ── Luxury Dark Editorial & Champagne Palette (preserved) ──
        obsidian: "#070A10",
        midnight: "#0C121E",
        "slate-lux": "#121A2B",
        alabaster: "#F4EFE6",
        champagne: "#DFC27D",

        // ── Core brand tokens (preserved for compatibility) ──
        tierra: "#090D16",
        crema: "#F4EFE6",
        dorado: {
          DEFAULT: "#C9A85C",
          light: "#DFC27D",
          muted: "#8E743D",
        },

        // ── Brand navy scale ──────────────────────
        navy: {
          DEFAULT: "#141D2F",
          950: "#060910",
          900: "#0B111E",
          800: "#111A2C",
          700: "#19253D",
        },
        smoke: "#1E293E",

        // ── Neutral grays ─────────────────────────
        gray: {
          400: "#A6A096",
          500: "#78736A",
          600: "#54504A",
        },

        // ── Warm stone / mid-tones ────────────────
        arena: "#E6DAC8",
        salvia: "#7A9E7E",
        piedra: "#9E9487",
        humo: "#151D2C",

        earth: {
          950: "#070A10",
          900: "#0F141F",
          800: "#192131",
          700: "#283246",
          400: "#9E9487",
          200: "#D5CBBF",
        },
        gold: {
          500: "#C9A85C",
          400: "#D7BA73",
          300: "#DFC27D",
          200: "#EAD9B0",
          100: "#F5ECD6",
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        heading: ['"Cormorant Garamond"', "Georgia", "serif"],
        outfit: ['"Cormorant Garamond"', "Georgia", "serif"],
        editorial: ['"Cormorant Garamond"', "Georgia", "serif"],
        cormorant: ['"Cormorant Garamond"', "Georgia", "serif"],
        body: ['"Manrope Variable"', "system-ui", "sans-serif"],
        sans: ['"Manrope Variable"', "system-ui", "sans-serif"],
        inter: ['"Manrope Variable"', "system-ui", "sans-serif"],
        accent: ['"Manrope Variable"', "system-ui", "sans-serif"],
        sohne: ['"Manrope Variable"', "system-ui", "sans-serif"],
        mono: [
          "var(--font-geist-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
export default config;

import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  prefix: "",
  // Tailwind wirkt nur unter #silentchat-root: Jede Utility bekommt den
  // ID-Selektor vorangestellt. So trifft sie keine WP-Admin-Elemente (WP nutzt
  // selbst .hidden, .fixed, .sticky), und sie schlägt WPs `.hidden{display:none}`
  // unabhängig von der Reihenfolge der Stylesheets. Portale (Sheet, Tooltip)
  // hängen deshalb ebenfalls in #silentchat-root, siehe src/lib/portal.ts.
  important: "#silentchat-root",
  corePlugins: {
    // Das globale Preflight würde Überschriften, Listen und Formulare des
    // ganzen WP-Admins zurücksetzen. Ein auf #silentchat-root beschränkter
    // Ersatz steht in src/index.css.
    preflight: false,
    // .container ist eine Komponente und bekäme den ID-Selektor nicht; wird nicht gebraucht.
    container: false,
  },
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter Variable", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--sc-border))",
        input: "hsl(var(--sc-input))",
        ring: "hsl(var(--sc-ring))",
        background: "hsl(var(--sc-background))",
        foreground: "hsl(var(--sc-foreground))",
        primary: {
          DEFAULT: "hsl(var(--sc-primary))",
          foreground: "hsl(var(--sc-primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--sc-secondary))",
          foreground: "hsl(var(--sc-secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--sc-destructive))",
          foreground: "hsl(var(--sc-destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--sc-muted))",
          foreground: "hsl(var(--sc-muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--sc-accent))",
          foreground: "hsl(var(--sc-accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--sc-popover))",
          foreground: "hsl(var(--sc-popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--sc-card))",
          foreground: "hsl(var(--sc-card-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--sc-success))",
          foreground: "hsl(var(--sc-success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--sc-warning))",
          foreground: "hsl(var(--sc-warning-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--sc-info))",
          foreground: "hsl(var(--sc-info-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sc-sidebar-background))",
          foreground: "hsl(var(--sc-sidebar-foreground))",
          primary: "hsl(var(--sc-sidebar-primary))",
          "primary-foreground": "hsl(var(--sc-sidebar-primary-foreground))",
          accent: "hsl(var(--sc-sidebar-accent))",
          "accent-foreground": "hsl(var(--sc-sidebar-accent-foreground))",
          border: "hsl(var(--sc-sidebar-border))",
          ring: "hsl(var(--sc-sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--sc-radius)",
        md: "calc(var(--sc-radius) - 2px)",
        sm: "calc(var(--sc-radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [animate],
} satisfies Config;

## Packages
framer-motion | Beautiful page transitions, scanning animations, and micro-interactions
date-fns | Human-readable date formatting for the scan history
lucide-react | Beautiful, consistent iconography for the agricultural theme
react-use | Useful custom hooks for window size and mounting

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["var(--font-sans)"],
  display: ["var(--font-display)"],
  malayalam: ["var(--font-malayalam)"],
}

Tailwind Config - extend colors:
colors: {
  background: "hsl(var(--background))",
  foreground: "hsl(var(--foreground))",
  primary: {
    DEFAULT: "hsl(var(--primary))",
    foreground: "hsl(var(--primary-foreground))",
  },
  card: {
    DEFAULT: "hsl(var(--card))",
    foreground: "hsl(var(--card-foreground))",
  },
  border: "hsl(var(--border))",
  muted: {
    DEFAULT: "hsl(var(--muted))",
    foreground: "hsl(var(--muted-foreground))",
  },
  success: {
    DEFAULT: "hsl(var(--success))",
    foreground: "hsl(var(--success-foreground))",
  }
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          900: "#0a0d12",
          800: "#0f131a",
          700: "#141923",
          600: "#1a2030",
        },
        line: "#222838",
        fg: {
          DEFAULT: "#e6edf3",
          muted: "#8b93a7",
          dim: "#5a6274",
        },
        brand: {
          DEFAULT: "#f59e0b",
          500: "#f59e0b",
          600: "#d97706",
        },
        up: "#22c55e",
        down: "#ef4444",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255,255,255,0.02) inset, 0 0 0 1px rgba(255,255,255,0.04)",
      },
    },
  },
  plugins: [],
};

import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}", "./src/features/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#f7f8fb",
        ink: "#14171f",
        muted: "#687083",
        line: "#d9dee8",
        accent: "#2563eb",
        success: "#16803c",
        warning: "#b7791f",
        danger: "#c2413a"
      },
      boxShadow: {
        panel: "0 1px 2px rgba(20, 23, 31, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;

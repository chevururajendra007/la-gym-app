import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0a0a0a",
        panel: "#121212",
        card: "#171717",
        line: "#2c2c2c",
        gold: "#ff6a1a",
        gold2: "#ffd2b8",
        cream: "#f6f6f4",
        mute: "#b3b3ad",
        good: "#8fd0a8",
        bad: "#e07a5f",
        leaf: "#12382c",
        leaf2: "#0c241c",
        orange: "#ef6c1a",
        kcream: "#fff8ef",
      },
      fontFamily: {
        sans: ["Outfit", "Noto Sans Telugu", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(228,177,90,0.35)",
      },
    },
  },
  plugins: [],
};

export default config;

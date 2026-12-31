import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b0a08",
        panel: "#14110e",
        card: "#1c1814",
        line: "#3a3126",
        gold: "#e4b15a",
        gold2: "#f6e3c0",
        cream: "#f7f1e6",
        mute: "#b6a894",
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

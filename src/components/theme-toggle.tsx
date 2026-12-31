"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = document.cookie.split("; ").find((row) => row.startsWith("lagym_theme="))?.split("=")[1];
    const next = saved === "light" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }, []);

  function choose(next: "dark" | "light") {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.cookie = `lagym_theme=${next}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <button
      type="button"
      className="btn btn-ghost min-h-10 px-3 text-sm"
      aria-pressed={theme === "light"}
      onClick={() => choose(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}

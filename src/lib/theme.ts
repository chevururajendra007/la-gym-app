import { cookies } from "next/headers";

export async function getTheme(): Promise<"dark" | "light"> {
  const value = (await cookies()).get("lagym_theme")?.value;
  return value === "light" ? "light" : "dark";
}

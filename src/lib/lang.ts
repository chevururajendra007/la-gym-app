"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Lang } from "./gym";

export async function getLang(): Promise<Lang> {
  const value = (await cookies()).get("lagym_lang")?.value;
  return value === "te" ? "te" : "en";
}

export async function setLang(lang: Lang, nextPath: string) {
  (await cookies()).set("lagym_lang", lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  redirect(nextPath.startsWith("/") ? nextPath : "/");
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { setLang } from "@/lib/lang";
import { n, type NavKey } from "@/lib/i18n";
import type { Lang } from "@/lib/gym";

export function LangToggle({ lang }: { lang: Lang }) {
  const path = usePathname();
  return (
    <div className="flex rounded-full border border-gold/40 p-1 text-sm font-semibold" role="group" aria-label={lang === "te" ? "భాష" : "Language"}>
      <button type="button" className={`min-h-10 rounded-full px-3 ${lang === "en" ? "bg-gold text-ink" : ""}`} aria-pressed={lang === "en"} onClick={() => setLang("en", path)}>
        English
      </button>
      <button type="button" className={`min-h-10 rounded-full px-3 ${lang === "te" ? "bg-gold text-ink" : ""}`} aria-pressed={lang === "te"} onClick={() => setLang("te", path)}>
        తెలుగు
      </button>
    </div>
  );
}

export function InstallPrompt({ lang }: { lang: Lang }) {
  const [ready, setReady] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setReady(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  if (!ready || hidden) return null;
  return (
    <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
      <p className="text-sm">{lang === "te" ? "ఫోన్‌లో లా జిమ్ యాప్‌లా పెట్టుకోండి." : "Add La Gym to your phone. It opens like an app."}</p>
      <div className="flex gap-2">
        <button
          className="btn btn-gold"
          type="button"
          onClick={async () => {
            await ready.prompt();
            setHidden(true);
          }}
        >
          {lang === "te" ? "ఇన్‌స్టాల్" : "Install"}
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => setHidden(true)}>
          {lang === "te" ? "తర్వాత" : "Later"}
        </button>
      </div>
    </div>
  );
}

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void> };

const memberItems: NavKey[] = ["home", "workouts", "coach", "book", "me"];
const memberHrefs: Record<string, string> = {
  home: "/app",
  workouts: "/app/workouts",
  coach: "/app/coach",
  book: "/app/appointments",
  me: "/app/profile",
};

export function MemberNav({ lang }: { lang: Lang }) {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/20 bg-ink/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur" aria-label="Member">
      <ul className="mx-auto flex max-w-3xl justify-between">
        {memberItems.map((key) => {
          const href = memberHrefs[key];
          const current = path === href || (key !== "home" && path.startsWith(href));
          return (
            <li key={key}>
              <Link className="nav-item" href={href} aria-current={current ? "page" : undefined}>
                <span className="text-base">{key === "coach" ? "●" : "•"}</span>
                {n(lang, key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const adminItems: { href: string; key: NavKey }[] = [
  { href: "/admin", key: "home" },
  { href: "/admin/members", key: "members" },
  { href: "/admin/fees", key: "fees" },
  { href: "/admin/appointments", key: "book" },
  { href: "/admin/more", key: "more" },
];

export function AdminNav({ lang, alerts }: { lang: Lang; alerts: number }) {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/20 bg-ink/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur" aria-label="Admin">
      <ul className="mx-auto flex max-w-3xl justify-between">
        {adminItems.map((item) => {
          const current = item.href === "/admin" ? path === "/admin" : path.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link className="nav-item" href={item.href} aria-current={current ? "page" : undefined}>
                <span>{item.key === "book" && alerts > 0 ? alerts : "•"}</span>
                {n(lang, item.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function PublicHeader({ lang }: { lang: Lang }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/5 bg-ink/80 px-4 py-3 backdrop-blur">
      <Link href="/" className="text-xl font-extrabold tracking-tight">
        LA <span className="text-gold">GYM</span>
      </Link>
      <div className="flex items-center gap-2">
        <LangToggle lang={lang} />
        <Link href="/login" className="btn btn-gold hidden sm:inline-flex">
          {n(lang, "login")}
        </Link>
      </div>
    </header>
  );
}

import Link from "next/link";
import { LangToggle, MemberNav } from "@/components/chrome";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";

const links = [
  ["/app", "Home"],
  ["/app/workouts", "Workout"],
  ["/app/coach", "AI Coach"],
  ["/app/nutrition", "Nutrition"],
  ["/app/profile", "Profile"],
] as const;

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const lang = await getLang();
  return (
    <div className="gym-bg min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/app" className="text-lg font-extrabold">SMARTFIT <span className="text-gold">AI</span></Link>
        <div className="flex items-center gap-2">
          {user.isDemo ? <span className="badge-demo">Demo</span> : null}
          <ThemeToggle />
          <LangToggle lang={lang} />
        </div>
      </header>
      <nav className="mx-auto hidden max-w-5xl gap-2 px-4 pb-2 md:flex" aria-label="Member">
        {links.map(([href, label]) => (
          <Link key={href} className="btn btn-ghost min-h-10 px-3 text-sm" href={href}>{label}</Link>
        ))}
      </nav>
      <main id="main" className="mx-auto max-w-5xl px-4 pb-28 md:pb-10">{children}</main>
      <MemberNav lang={lang} />
    </div>
  );
}

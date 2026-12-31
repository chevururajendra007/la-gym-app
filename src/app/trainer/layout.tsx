import Link from "next/link";
import { LangToggle } from "@/components/chrome";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireTrainer } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export default async function TrainerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireTrainer();
  const lang = await getLang();
  return (
    <div className="gym-bg min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/trainer" className="text-lg font-extrabold">SMARTFIT <span className="text-gold">AI</span></Link>
        <div className="flex items-center gap-2">
          {user.isDemo ? <span className="badge-demo">Demo</span> : null}
          <ThemeToggle />
          <LangToggle lang={lang} />
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 pb-10">{children}</main>
    </div>
  );
}

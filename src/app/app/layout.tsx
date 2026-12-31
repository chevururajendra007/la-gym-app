import Link from "next/link";
import { LangToggle, MemberNav } from "@/components/chrome";
import { requireUser } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  const lang = await getLang();
  return (
    <div className="gym-bg min-h-screen">
      <header className="flex items-center justify-between px-4 py-3">
        <Link href="/app" className="text-xl font-extrabold">LA <span className="text-gold">GYM</span></Link>
        <LangToggle lang={lang} />
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 pb-28">{children}</main>
      <MemberNav lang={lang} />
    </div>
  );
}

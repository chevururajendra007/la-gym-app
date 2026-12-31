import Link from "next/link";
import { AdminNav, LangToggle } from "@/components/chrome";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { roleLabel } from "@/lib/roles";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const lang = await getLang();
  const alerts = await prisma.notification.count({ where: { read: false } });
  return (
    <div className="gym-bg admin-shell">
      <AdminNav lang={lang} alerts={alerts} />
      <div>
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <Link href="/admin" className="text-lg font-extrabold md:hidden">SMARTFIT <span className="text-gold">AI</span></Link>
            <p className="text-sm text-mute">{roleLabel(user.role)} · La Gym{user.isDemo ? " · Demo" : ""}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/notifications" className="btn btn-ghost min-h-10 px-3">{alerts}</Link>
            <ThemeToggle />
            <LangToggle lang={lang} />
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 pb-28 md:pb-10">{children}</main>
      </div>
    </div>
  );
}

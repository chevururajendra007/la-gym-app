import Link from "next/link";
import { AdminNav, LangToggle } from "@/components/chrome";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const lang = await getLang();
  const alerts = await prisma.notification.count({ where: { read: false } });
  return (
    <div className="gym-bg min-h-screen">
      <header className="flex items-center justify-between px-4 py-3">
        <Link href="/admin" className="text-xl font-extrabold">LA <span className="text-gold">GYM</span></Link>
        <div className="flex items-center gap-2">
          <Link href="/admin/notifications" className="btn btn-ghost min-h-10 px-3">{alerts}</Link>
          <LangToggle lang={lang} />
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 pb-28">{children}</main>
      <AdminNav lang={lang} alerts={alerts} />
    </div>
  );
}

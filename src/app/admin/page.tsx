import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function AdminHome() {
  await requireAdmin();
  const lang = await getLang();
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 6 * 86400000);
  const soon = new Date(now.getTime() + 7 * 86400000);
  const [members, trials, expiring, overdue, pendingPays, checkins, alerts] = await Promise.all([
    prisma.membership.count({ where: { status: "ACTIVE", endDate: { gt: now } } }),
    prisma.membership.count({ where: { status: "TRIAL", trialEndsAt: { gt: now } } }),
    prisma.membership.findMany({ where: { status: "ACTIVE", endDate: { gt: now, lte: soon } }, include: { plan: true } }),
    prisma.membership.findMany({
      where: { OR: [{ status: "ACTIVE", endDate: { lt: now } }, { status: "EXPIRED" }, { status: "TRIAL", trialEndsAt: { lt: now } }] },
      include: { plan: true, user: true },
    }),
    prisma.payment.aggregate({ where: { status: "PENDING" }, _sum: { amountInr: true }, _count: true }),
    prisma.checkIn.findMany({ where: { at: { gte: weekAgo } } }),
    prisma.notification.findMany({ where: { read: false }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const dues = overdue.reduce((sum, row) => sum + (row.plan?.priceInr || 1000), 0);
  const days = [...Array(7)].map((_, index) => {
    const day = new Date(now.getTime() - (6 - index) * 86400000);
    const key = day.toISOString().slice(0, 10);
    const count = checkins.filter((row) => row.at.toISOString().slice(0, 10) === key).length;
    return { key: key.slice(5), count };
  });
  const max = Math.max(...days.map((day) => day.count), 1);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Desk", "డెస్క్")}</h1>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={tx(lang, "Active", "యాక్టివ్")} value={String(members)} />
        <Stat label={tx(lang, "Trials", "ట్రయల్స్")} value={String(trials)} />
        <Stat label={tx(lang, "Expiring", "ముగుస్తున్నవి")} value={String(expiring.length)} />
        <Stat label={tx(lang, "Dues", "బకాయి")} value={inr(dues)} />
      </section>
      <section className="card p-4">
        <h2 className="font-bold">{tx(lang, "Check-ins, last 7 days", "గత 7 రోజుల చెక్-ఇన్లు")}</h2>
        <div className="mt-3 flex h-32 items-end gap-2">
          {days.map((day) => (
            <div key={day.key} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full rounded-t bg-gold" style={{ height: `${(day.count / max) * 100}%`, minHeight: day.count ? 8 : 2 }} />
              <span className="text-[10px] text-mute">{day.key}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-mute">{tx(lang, "Waiting to confirm", "నిర్ధారణ కోసం")} {inr(pendingPays._sum.amountInr || 0)} · {pendingPays._count}</p>
      </section>
      <section className="card p-4">
        <h2 className="font-bold">{tx(lang, "New", "కొత్తవి")}</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {alerts.map((item) => (
            <li key={item.id}><Link className="text-gold" href={item.href}>{lang === "te" ? item.titleTe : item.titleEn} — {lang === "te" ? item.bodyTe : item.bodyEn}</Link></li>
          ))}
          {alerts.length === 0 ? <li className="text-mute">{tx(lang, "Nothing new.", "కొత్తది లేదు.")}</li> : null}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-mute">{label}</p>
      <p className="text-2xl font-extrabold text-gold">{value}</p>
    </div>
  );
}

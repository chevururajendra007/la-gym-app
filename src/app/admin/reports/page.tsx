import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function ReportsPage() {
  await requireAdmin();
  const lang = await getLang();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [members, active, trials, pending, revenue, orders] = await Promise.all([
    prisma.user.count({ where: { role: "MEMBER" } }),
    prisma.membership.count({ where: { status: "ACTIVE", endDate: { gt: now } } }),
    prisma.membership.count({ where: { status: "TRIAL", trialEndsAt: { gt: now } } }),
    prisma.payment.count({ where: { status: "PENDING" } }),
    prisma.payment.aggregate({ where: { status: "CONFIRMED", confirmedAt: { gte: monthStart } }, _sum: { amountInr: true } }),
    prisma.kitchenOrder.count(),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Reports", "నివేదికలు")}</h1>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <article className="card p-4"><p className="text-mute">{tx(lang, "Members", "సభ్యులు")}</p><p className="text-3xl font-extrabold">{members}</p></article>
        <article className="card p-4"><p className="text-mute">{tx(lang, "Active", "యాక్టివ్")}</p><p className="text-3xl font-extrabold">{active}</p></article>
        <article className="card p-4"><p className="text-mute">{tx(lang, "Trials", "ట్రయల్స్")}</p><p className="text-3xl font-extrabold">{trials}</p></article>
        <article className="card p-4"><p className="text-mute">{tx(lang, "Pending payments", "పెండింగ్")}</p><p className="text-3xl font-extrabold">{pending}</p></article>
        <article className="card p-4"><p className="text-mute">{tx(lang, "Revenue this month", "ఈ నెల ఆదాయం")}</p><p className="text-3xl font-extrabold">{inr(revenue._sum.amountInr || 0)}</p></article>
        <article className="card p-4"><p className="text-mute">{tx(lang, "Kitchen orders", "కిచెన్ ఆర్డర్లు")}</p><p className="text-3xl font-extrabold">{orders}</p></article>
      </section>
      <div className="flex flex-wrap gap-2">
        <a className="btn btn-gold" href="/api/admin/export?kind=members">Members CSV</a>
        <a className="btn btn-ghost" href="/api/admin/export?kind=payments">Payments CSV</a>
        <a className="btn btn-ghost" href="/api/admin/export?kind=attendance">Attendance CSV</a>
        <a className="btn btn-ghost" href="/api/admin/export?kind=orders">Orders CSV</a>
      </div>
    </div>
  );
}

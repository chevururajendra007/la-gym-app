import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatWhen, inr } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function PayHome({ searchParams }: { searchParams: Promise<{ pending?: string }> }) {
  const user = await requireUser();
  const lang = await getLang();
  const query = await searchParams;
  const [plans, payments] = await Promise.all([
    prisma.plan.findMany({ where: { active: true }, orderBy: { sort: "asc" } }),
    prisma.payment.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8, include: { plan: true } }),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Pay", "చెల్లింపు")}</h1>
      {query.pending ? <p className="text-gold">{tx(lang, "The desk has your “I have paid” note. The plan starts when they confirm.", "“చెల్లించాను” అని డెస్క్‌కు వెళ్లింది. వాళ్లు నిర్ధారించాక ప్లాన్ మొదలవుతుంది.")}</p> : null}
      <ul className="grid gap-3 md:grid-cols-2">
        {plans.map((plan) => (
          <li key={plan.id} className="card p-4">
            <h2 className="text-xl font-bold">{lang === "te" ? plan.nameTe : plan.nameEn}</h2>
            <p className="text-3xl font-extrabold text-gold">{inr(plan.priceInr)}</p>
            <Link className="btn btn-gold mt-3" href={`/app/pay/${plan.id}`}>{tx(lang, "Pay this", "ఇది చెల్లించు")}</Link>
          </li>
        ))}
      </ul>
      <ul className="flex flex-col gap-2">
        {payments.map((payment) => (
          <li key={payment.id} className="card px-4 py-3">
            <p className="font-bold">{inr(payment.amountInr)} · {payment.status}</p>
            <p className="text-sm text-mute">{payment.plan ? (lang === "te" ? payment.plan.nameTe : payment.plan.nameEn) : payment.method} · {formatWhen(payment.createdAt)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

import Link from "next/link";
import { PublicHeader } from "@/components/chrome";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { currentUser } from "@/lib/auth";

export const metadata = { title: "Plans" };

export default async function PlansPage() {
  const lang = await getLang();
  const [plans, user] = await Promise.all([
    prisma.plan.findMany({ where: { active: true }, orderBy: { sort: "asc" } }),
    currentUser(),
  ]);
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-4xl font-extrabold">{tx(lang, "Membership", "సభ్యత్వం")}</h1>
        <p className="mt-2 text-mute">{tx(lang, "Every new member gets 10 days with the full app. Then pick a plan and pay Prasanna on PhonePe.", "కొత్త సభ్యుడికి 10 రోజులు పూర్తి యాప్. తర్వాత ప్లాన్ ఎంచుకుని ప్రసన్నకు ఫోన్‌పేలో చెల్లించండి.")}</p>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {plans.map((plan) => (
            <li key={plan.id} className="card p-5">
              <h2 className="text-2xl font-bold">{lang === "te" ? plan.nameTe : plan.nameEn}</h2>
              <p className="mt-2 text-4xl font-extrabold text-gold">{inr(plan.priceInr)}</p>
              <Link className="btn btn-gold mt-4" href={user ? `/app/pay/${plan.id}` : `/login?next=/app/pay/${plan.id}`}>
                {tx(lang, "Pay with PhonePe", "ఫోన్‌పేతో చెల్లించు")}
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

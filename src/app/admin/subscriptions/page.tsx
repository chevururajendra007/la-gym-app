import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function SubscriptionsPage() {
  await requireAdmin();
  const lang = await getLang();
  const plans = await prisma.plan.findMany({ orderBy: { sort: "asc" } });
  const gym = await prisma.gym.findUnique({ where: { slug: "la-gym" } });
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Subscriptions", "సబ్‌స్క్రిప్షన్లు")}</h1>
      <p>{tx(lang, "Trial length for new members", "కొత్త సభ్యుల ట్రయల్ రోజులు")}: {gym?.trialDays ?? 10} {tx(lang, "days", "రోజులు")}. {tx(lang, "Existing trials keep the end date already saved.", "ఇప్పటికే ఉన్న ట్రయల్ తేదీలు మారవు.")}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {plans.map((plan) => (
          <li key={plan.id} className="card p-4">
            <p className="text-mute">{plan.nameEn}</p>
            <p className="text-3xl font-extrabold text-gold">{inr(plan.priceInr)}</p>
            <p className="text-sm">{plan.months} {tx(lang, "month", "నెల")} · {plan.tier}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

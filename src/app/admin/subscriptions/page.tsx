import { savePlanConfigAction } from "@/lib/actions";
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
      <form action={savePlanConfigAction} className="card grid gap-2 p-4">
        <input type="hidden" name="id" value={plans[0]?.id || ""} />
        <input type="hidden" name="priceInr" value={plans[0]?.priceInr || 0} />
        <input type="hidden" name="months" value={plans[0]?.months || 1} />
        <input type="hidden" name="benefitsEn" value={plans[0]?.benefitsEn || ""} />
        <input type="hidden" name="tier" value={plans[0]?.tier || "MONTHLY"} />
        <input type="hidden" name="active" value="on" />
        <label className="label" htmlFor="trialDays">Trial days for new members</label>
        <input className="field" id="trialDays" name="trialDays" type="number" defaultValue={gym?.trialDays ?? 10} />
        <button className="btn btn-gold" type="submit">Save trial length</button>
      </form>
      <p>{tx(lang, "Existing trials keep the end date already saved.", "ఇప్పటికే ఉన్న ట్రయల్ తేదీలు మారవు.")}</p>
      <p className="text-sm text-mute">Free: basic info, 5 coach questions, basic tracking. Trial: coach, diet, trainer booking. Monthly: workout, diet, coach, tracking. Premium: weekly report and trainer consultation.</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {plans.map((plan) => (
          <li key={plan.id} className="card p-4">
            <p className="text-mute">{plan.nameEn}</p>
            <p className="text-3xl font-extrabold text-gold">{inr(plan.priceInr)}</p>
            <form action={savePlanConfigAction} className="mt-3 grid gap-2">
              <input type="hidden" name="id" value={plan.id} />
              <input className="field" name="priceInr" type="number" defaultValue={plan.priceInr} />
              <input className="field" name="months" type="number" defaultValue={plan.months} />
              <input className="field" name="benefitsEn" defaultValue={plan.benefitsEn} placeholder="Benefits" />
              <select className="field" name="tier" defaultValue={plan.tier === "PREMIUM" ? "PREMIUM" : "MONTHLY"}>
                <option value="MONTHLY">Monthly</option>
                <option value="PREMIUM">Premium</option>
              </select>
              <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={plan.active} /> Active</label>
              <input type="hidden" name="trialDays" value={gym?.trialDays ?? 10} />
              <button className="btn btn-gold" type="submit">Save plan</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}

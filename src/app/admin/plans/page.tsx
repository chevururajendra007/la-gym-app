import { savePlanAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function AdminPlans({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const lang = await getLang();
  const query = await searchParams;
  const plans = await prisma.workoutPlan.findMany({ where: { isTemplate: true }, orderBy: { level: "asc" } });
  const prices = await prisma.plan.findMany({ orderBy: { sort: "asc" } });
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Plans", "ప్లాన్లు")}</h1>
      {query.saved ? <p className="text-good">{tx(lang, "Saved.", "సేవ్ అయింది.")}</p> : null}
      <ul className="grid gap-2 md:grid-cols-2">
        {prices.map((plan) => <li key={plan.id} className="card px-4 py-3">{plan.nameEn} / {plan.nameTe} · ₹{plan.priceInr}</li>)}
      </ul>
      {plans.map((plan) => (
        <form key={plan.id} action={savePlanAction} className="card grid gap-3 p-4">
          <input type="hidden" name="id" value={plan.id} />
          <p className="text-sm text-gold">{plan.level}</p>
          <input className="field" name="nameEn" defaultValue={plan.nameEn} aria-label="English name" />
          <input className="field" name="nameTe" defaultValue={plan.nameTe} aria-label="Telugu name" />
          <button className="btn btn-gold" type="submit">{tx(lang, "Save names", "పేర్లు సేవ్")}</button>
        </form>
      ))}
    </div>
  );
}

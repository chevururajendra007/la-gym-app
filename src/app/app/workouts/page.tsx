import Link from "next/link";
import { generatePlanAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { Paywall } from "@/components/media";
import { prisma } from "@/lib/db";
import { canTrain, membershipAccess } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function WorkoutsPage() {
  const user = await requireUser();
  const lang = await getLang();
  const access = membershipAccess(user.membership, user.role);
  if (!canTrain(access)) return <Paywall lang={lang} frozen={access === "frozen"} />;
  const plans = await prisma.workoutPlan.findMany({
    where: { OR: [{ isTemplate: true }, { userId: user.id }] },
    orderBy: [{ isTemplate: "asc" }, { createdAt: "desc" }],
    include: { days: true },
  });
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Workouts", "వ్యాయామం")}</h1>
      <form action={generatePlanAction}>
        <button className="btn btn-gold" type="submit">{tx(lang, "Build my week from my profile", "నా ప్రొఫైల్ నుంచి వారం తయారు చేయి")}</button>
      </form>
      <ul className="grid gap-3 md:grid-cols-2">
        {plans.map((plan) => (
          <li key={plan.id} className="card p-4">
            <p className="text-xs uppercase tracking-wider text-gold">{plan.isTemplate ? tx(lang, "Gym plan", "జిమ్ ప్లాన్") : tx(lang, "Mine", "నాది")}</p>
            <h2 className="text-2xl font-bold">{lang === "te" ? plan.nameTe : plan.nameEn}</h2>
            <p className="text-sm text-mute">{plan.days.length} {tx(lang, "days", "రోజులు")}</p>
            <Link className="btn btn-ghost mt-3" href={`/app/workouts/${plan.id}`}>{tx(lang, "Open", "తెరవండి")}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

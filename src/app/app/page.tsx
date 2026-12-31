import Link from "next/link";
import { checkInAction, logWaterAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { InstallPrompt } from "@/components/chrome";
import { prisma } from "@/lib/db";
import { daysBetween, formatWhen, kolkataParts, membershipAccess, zonedDate } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { memberPlan } from "@/lib/plans";
import { bmi, calorieTarget, proteinTarget } from "@/lib/nutrition";

export default async function MemberHome({ searchParams }: { searchParams: Promise<{ in?: string }> }) {
  const user = await requireUser();
  const lang = await getLang();
  const query = await searchParams;
  const access = membershipAccess(user.membership, user.role);
  const plan = await memberPlan(user.id, user.level);
  const day = plan && plan.days.length ? plan.days[new Date().getDay() % plan.days.length] : null;
  const nextAppt = await prisma.appointment.findFirst({
    where: { userId: user.id, status: { in: ["PENDING", "ACCEPTED"] }, whenAt: { gte: new Date() } },
    orderBy: { whenAt: "asc" },
  });
  const start = zonedDate(kolkataParts().date, "00:00");
  const weekStart = new Date(start.getTime() - 6 * 86400000);
  const [logs, checked, water] = await Promise.all([
    prisma.workoutLog.findMany({ where: { userId: user.id, performedAt: { gte: weekStart } } }),
    prisma.checkIn.findFirst({ where: { userId: user.id, at: { gte: start } } }),
    prisma.waterLog.findMany({ where: { userId: user.id, loggedAt: { gte: start } } }),
  ]);
  const waterMl = water.reduce((sum, row) => sum + row.ml, 0);
  const calories = calorieTarget(user);
  const protein = proteinTarget(user.weightKg, user.goal);
  const days = new Set(logs.map((log) => kolkataParts(log.performedAt).date));
  let streak = 0;
  for (let i = 0; i < 30; i += 1) {
    const key = kolkataParts(new Date(Date.now() - i * 86400000)).date;
    if (days.has(key) || (i > 0 && false)) {
      if (days.has(key)) streak += 1;
      else if (i === 0) continue;
      else break;
    } else if (i === 0) continue;
    else break;
  }
  const trialLeft = user.membership?.status === "TRIAL" && user.membership.trialEndsAt ? daysBetween(new Date(), user.membership.trialEndsAt) : null;
  const planLeft = user.membership?.endDate ? daysBetween(new Date(), user.membership.endDate) : null;
  return (
    <div className="flex flex-col gap-4">
      <InstallPrompt lang={lang} />
      <div>
        <p className="text-mute">{tx(lang, "Hello", "నమస్కారం")}</p>
        <h1 className="text-4xl font-extrabold">{user.name} {user.isDemo ? <span className="badge-demo">Demo</span> : null}</h1>
        {user.motto ? <p className="text-gold">{user.motto}</p> : null}
      </div>
      <section className="card p-4">
        <p className="text-sm uppercase tracking-wider text-gold">{tx(lang, "Membership", "సభ్యత్వం")}</p>
        {access === "trial" ? <p className="text-2xl font-bold">{tx(lang, `${trialLeft} days left in your free trial`, `ఉచిత ట్రయల్‌లో ${trialLeft} రోజులు మిగిలాయి`)}</p> : null}
        {access === "full" && user.role !== "ADMIN" ? <p className="text-2xl font-bold">{user.membership?.plan ? (lang === "te" ? user.membership.plan.nameTe : user.membership.plan.nameEn) : tx(lang, "Active", "యాక్టివ్")}{planLeft !== null ? ` · ${planLeft} ${tx(lang, "days", "రోజులు")}` : ""}</p> : null}
        {access === "paywall" ? <p className="text-2xl font-bold">{tx(lang, "Trial over. A plan opens the coach again.", "ట్రయల్ అయిపోయింది. ప్లాన్ తీసుకుంటే కోచ్ మళ్లీ తెరుచుకుంటుంది.")}</p> : null}
        {access === "frozen" ? <p className="text-2xl font-bold">{tx(lang, "Membership paused.", "సభ్యత్వం ఆగి ఉంది.")}</p> : null}
        <Link className="btn btn-gold mt-3" href="/plans">{tx(lang, "Plans", "ప్లాన్లు")}</Link>
      </section>
      <section className="card overflow-hidden">
        {day?.exercises[0]?.equipment?.photo ? <img src={day.exercises[0].equipment.photo} alt="" className="h-40 w-full object-cover" /> : null}
        <div className="p-4">
          <p className="text-sm uppercase tracking-wider text-gold">{tx(lang, "Next workout", "తదుపరి వ్యాయామం")}</p>
          <h2 className="text-2xl font-bold">{day ? (lang === "te" ? day.nameTe : day.nameEn) : tx(lang, "No week yet", "ఇంకా వారం లేదు")}</h2>
          <Link className="btn btn-ghost mt-3" href={plan ? `/app/workouts/${plan.id}` : "/app/workouts"}>{tx(lang, "Open", "తెరవండి")}</Link>
        </div>
      </section>
      <section className="card p-4">
        <p className="text-sm uppercase tracking-wider text-gold">{tx(lang, "Appointment", "అపాయింట్‌మెంట్")}</p>
        <p className="text-lg">{nextAppt ? `${nextAppt.type === "PT" ? "PT" : tx(lang, "Visit", "విజిట్")} · ${formatWhen(nextAppt.whenAt)} · ${nextAppt.status}` : tx(lang, "Nothing booked.", "ఏమీ బుక్ కాలేదు.")}</p>
      </section>
      <div className="grid grid-cols-2 gap-3">
        <Link className="btn btn-gold" href="/app/coach">{tx(lang, "Coach", "కోచ్")}</Link>
        <Link className="btn btn-ghost" href="/app/track">{tx(lang, "Log a set", "సెట్ నమోదు")}</Link>
        <Link className="btn btn-ghost" href="/app/appointments">{tx(lang, "Book", "బుక్")}</Link>
        <Link className="btn btn-ghost" href="/kitchen">{tx(lang, "Kitchen", "కిచెన్")}</Link>
      </div>
      <section className="grid grid-cols-2 gap-3">
        <article className="card p-4"><p className="text-sm text-mute">BMI</p><p className="text-2xl font-extrabold">{bmi(user.weightKg, user.heightCm) ?? "—"}</p></article>
        <article className="card p-4"><p className="text-sm text-mute">{tx(lang, "Calories", "కేలరీలు")}</p><p className="text-2xl font-extrabold">{calories ?? "—"}</p></article>
        <article className="card p-4"><p className="text-sm text-mute">{tx(lang, "Protein g", "ప్రోటీన్")}</p><p className="text-2xl font-extrabold">{protein ?? "—"}</p></article>
        <article className="card p-4">
          <p className="text-sm text-mute">{tx(lang, "Water today", "ఈరోజు నీరు")}</p>
          <p className="text-2xl font-extrabold">{waterMl} ml</p>
          <form action={logWaterAction} className="mt-2">
            <input type="hidden" name="ml" value="250" />
            <button className="btn btn-ghost min-h-10 w-full" type="submit">{tx(lang, "Add 250 ml", "250 ml జోడించు")}</button>
          </form>
        </article>
      </section>
      <section className="card flex items-center justify-between p-4">
        <div>
          <p className="text-sm text-mute">{tx(lang, "This week", "ఈ వారం")}</p>
          <p className="text-2xl font-extrabold">{days.size}/{user.weeklyGoal}</p>
          <p className="text-sm text-mute">{tx(lang, "Streak", "వరుస")} {streak}</p>
        </div>
        <form action={checkInAction}>
          <button className="btn btn-gold" type="submit" disabled={Boolean(checked)}>{checked || query.in ? tx(lang, "Checked in", "వచ్చాను") : tx(lang, "I'm here", "నేను వచ్చాను")}</button>
        </form>
      </section>
    </div>
  );
}

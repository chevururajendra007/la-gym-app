import { requireUser } from "@/lib/auth";
import { Paywall } from "@/components/media";
import { logProteinAction } from "@/lib/actions";
import { prisma } from "@/lib/db";
import { canTrain, membershipAccess } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { canSeeWeeklyReport, tierOf } from "@/lib/tiers";

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function bars(values: { key: string; value: number }[]) {
  const max = Math.max(...values.map((row) => row.value), 1);
  return (
    <div className="mt-3 flex h-28 items-end gap-1">
      {values.map((row) => (
        <div key={row.key} className="flex flex-1 flex-col items-center gap-1">
          <div className="w-full rounded-t bg-gold" style={{ height: `${(row.value / max) * 100}%`, minHeight: row.value ? 6 : 2 }} title={`${row.key}: ${row.value}`} />
          <span className="text-[9px] text-mute">{row.key.slice(5)}</span>
        </div>
      ))}
    </div>
  );
}

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const user = await requireUser();
  const lang = await getLang();
  if (!canTrain(membershipAccess(user.membership, user.role))) return <Paywall lang={lang} />;
  const range = (await searchParams).range === "month" ? 30 : 7;
  const since = new Date(Date.now() - (range - 1) * 86400000);
  const [weights, logs, water, protein] = await Promise.all([
    prisma.weightLog.findMany({ where: { userId: user.id, loggedAt: { gte: since } }, orderBy: { loggedAt: "asc" } }),
    prisma.workoutLog.findMany({ where: { userId: user.id, performedAt: { gte: since } } }),
    prisma.waterLog.findMany({ where: { userId: user.id, loggedAt: { gte: since } } }),
    prisma.proteinLog.findMany({ where: { userId: user.id, loggedAt: { gte: since } } }),
  ]);
  const days = [...Array(range)].map((_, index) => dayKey(new Date(since.getTime() + index * 86400000)));
  const weightSeries = days.map((key) => ({ key, value: weights.filter((row) => dayKey(row.loggedAt) === key).at(-1)?.weightKg || 0 }));
  const workoutSeries = days.map((key) => ({ key, value: logs.filter((row) => dayKey(row.performedAt) === key).length }));
  const waterSeries = days.map((key) => ({ key, value: water.filter((row) => dayKey(row.loggedAt) === key).reduce((sum, row) => sum + row.ml, 0) }));
  const proteinSeries = days.map((key) => ({ key, value: protein.filter((row) => dayKey(row.loggedAt) === key).reduce((sum, row) => sum + row.grams, 0) }));
  const tier = tierOf(user.membership, user.role);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Progress", "పురోగతి")}</h1>
      <div className="flex gap-2">
        <a className="btn btn-ghost" href="/app/progress?range=week">{tx(lang, "Week", "వారం")}</a>
        <a className="btn btn-ghost" href="/app/progress?range=month">{tx(lang, "Month", "నెల")}</a>
      </div>
      <section className="card p-4"><h2 className="font-bold">{tx(lang, "Weight kg", "బరువు")}</h2>{bars(weightSeries)}</section>
      <section className="card p-4"><h2 className="font-bold">{tx(lang, "Workouts logged", "నమోదైన వ్యాయామాలు")}</h2>{bars(workoutSeries)}</section>
      <section className="card p-4"><h2 className="font-bold">{tx(lang, "Water ml", "నీరు")}</h2>{bars(waterSeries)}</section>
      <section className="card p-4"><h2 className="font-bold">{tx(lang, "Protein g", "ప్రోటీన్")}</h2>{bars(proteinSeries)}</section>
      <form action={logProteinAction} className="card flex gap-2 p-4">
        <input className="field" name="grams" type="number" min={1} max={200} placeholder={tx(lang, "Protein grams eaten", "తిన్న ప్రోటీన్ గ్రాములు")} required />
        <button className="btn btn-gold" type="submit">{tx(lang, "Log", "నమోదు")}</button>
      </form>
      {canSeeWeeklyReport(tier) ? (
        <section className="card p-4">
          <h2 className="font-bold">{tx(lang, "Weekly report", "వారపు నివేదిక")}</h2>
          <p>{tx(lang, "Sessions", "సెషన్లు")}: {logs.length}. {tx(lang, "Water", "నీరు")}: {water.reduce((sum, row) => sum + row.ml, 0)} ml. {tx(lang, "Protein logged", "ప్రోటీన్")}: {protein.reduce((sum, row) => sum + row.grams, 0)} g.</p>
        </section>
      ) : (
        <p className="text-mute">{tx(lang, "The weekly progress report is part of Premium.", "వారపు నివేదిక ప్రీమియంలో ఉంటుంది.")}</p>
      )}
    </div>
  );
}

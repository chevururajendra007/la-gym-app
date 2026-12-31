import { requireUser } from "@/lib/auth";
import { Paywall } from "@/components/media";
import { prisma } from "@/lib/db";
import { canTrain, formatDay, membershipAccess } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function ProgressPage() {
  const user = await requireUser();
  const lang = await getLang();
  if (!canTrain(membershipAccess(user.membership, user.role))) return <Paywall lang={lang} />;
  const [weights, logs] = await Promise.all([
    prisma.weightLog.findMany({ where: { userId: user.id }, orderBy: { loggedAt: "asc" } }),
    prisma.workoutLog.findMany({ where: { userId: user.id }, orderBy: { performedAt: "asc" } }),
  ]);
  const prs = new Map<string, number>();
  for (const log of logs) {
    const key = log.nameEn;
    prs.set(key, Math.max(prs.get(key) || 0, log.weightKg));
  }
  const max = Math.max(...weights.map((row) => row.weightKg), 1);
  const min = Math.min(...weights.map((row) => row.weightKg), max);
  const span = Math.max(max - min, 1);
  const points = weights.map((row, index) => {
    const x = weights.length === 1 ? 50 : (index / (weights.length - 1)) * 100;
    const y = 100 - ((row.weightKg - min) / span) * 80 - 10;
    return `${x},${y}`;
  }).join(" ");
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Progress", "పురోగతి")}</h1>
      <section className="card p-4">
        <h2 className="font-bold">{tx(lang, "Body weight", "శరీర బరువు")}</h2>
        {weights.length < 2 ? <p className="text-mute">{tx(lang, "Update your weight in profile to draw this.", "ప్రొఫైల్‌లో బరువు మారిస్తే ఇక్కడ కనిపిస్తుంది.")}</p> : (
          <svg viewBox="0 0 100 100" className="mt-2 h-40 w-full" role="img" aria-label={tx(lang, "Weight chart", "బరువు చార్ట్")}>
            <polyline fill="none" stroke="#e4b15a" strokeWidth="2" points={points} />
          </svg>
        )}
        <ul className="mt-2 text-sm text-mute">
          {weights.slice(-6).map((row) => <li key={row.id}>{formatDay(row.loggedAt)} · {row.weightKg} kg</li>)}
        </ul>
      </section>
      <section className="card p-4">
        <h2 className="font-bold">{tx(lang, "Best lifts", "అత్యధిక బరువులు")}</h2>
        <ul className="mt-2 flex flex-col gap-1">
          {[...prs.entries()].filter(([, weight]) => weight > 0).map(([name, weight]) => (
            <li key={name} className="flex justify-between"><span>{name}</span><strong>{weight} kg</strong></li>
          ))}
        </ul>
        {logs.length === 0 ? <p className="text-mute">{tx(lang, "Log a workout to see this.", "వ్యాయామం నమోదు చేస్తే ఇక్కడ కనిపిస్తుంది.")}</p> : null}
      </section>
    </div>
  );
}

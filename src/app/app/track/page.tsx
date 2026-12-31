import { logWorkoutAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { Paywall } from "@/components/media";
import { prisma } from "@/lib/db";
import { canTrain, formatWhen, membershipAccess } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const user = await requireUser();
  const lang = await getLang();
  const query = await searchParams;
  if (!canTrain(membershipAccess(user.membership, user.role))) return <Paywall lang={lang} />;
  const [equipment, logs] = await Promise.all([
    prisma.equipment.findMany({ orderBy: { sort: "asc" } }),
    prisma.workoutLog.findMany({ where: { userId: user.id }, orderBy: { performedAt: "desc" }, take: 12 }),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Log a set", "సెట్ నమోదు")}</h1>
      {query.saved ? <p className="text-good">{tx(lang, "Saved.", "సేవ్ అయింది.")}</p> : null}
      <form action={logWorkoutAction} className="card grid gap-3 p-4 md:grid-cols-2">
        <label className="label md:col-span-2" htmlFor="equipmentId">{tx(lang, "Machine", "మెషిన్")}</label>
        <select className="field md:col-span-2" id="equipmentId" name="equipmentId" defaultValue={equipment[0]?.id}>
          {equipment.map((item) => (
            <option key={item.id} value={item.id}>{lang === "te" ? item.nameTe : item.nameEn}</option>
          ))}
        </select>
        <label className="label" htmlFor="name">{tx(lang, "Exercise name", "వ్యాయామం పేరు")}</label>
        <input className="field md:col-span-2" id="name" name="nameEn" placeholder={tx(lang, "Leg press", "లెగ్ ప్రెస్")} />
        <label className="label" htmlFor="sets">{tx(lang, "Sets", "సెట్లు")}</label>
        <input className="field" id="sets" name="sets" type="number" min={1} defaultValue={3} required />
        <label className="label" htmlFor="reps">{tx(lang, "Reps", "రెప్స్")}</label>
        <input className="field" id="reps" name="reps" type="number" min={1} defaultValue={10} required />
        <label className="label" htmlFor="weightKg">{tx(lang, "Weight, kg", "బరువు, కిలోలు")}</label>
        <input className="field" id="weightKg" name="weightKg" type="number" min={0} step="0.5" defaultValue={0} />
        <button className="btn btn-gold md:col-span-2" type="submit">{tx(lang, "Save", "సేవ్")}</button>
      </form>
      <ul className="flex flex-col gap-2">
        {logs.map((log) => (
          <li key={log.id} className="card px-4 py-3">
            <p className="font-bold">{lang === "te" && log.nameTe ? log.nameTe : log.nameEn}</p>
            <p className="text-sm text-mute">{log.sets}×{log.reps}{log.weightKg ? ` · ${log.weightKg} kg` : ""} · {formatWhen(log.performedAt)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

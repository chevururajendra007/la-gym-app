import { notFound } from "next/navigation";
import { trainerAssignPlanAction, trainerEditExerciseAction } from "@/lib/actions";
import { requireTrainer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bmi } from "@/lib/nutrition";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function TrainerMember({ params }: { params: Promise<{ id: string }> }) {
  await requireTrainer();
  const { id } = await params;
  const lang = await getLang();
  const member = await prisma.user.findUnique({
    where: { id },
    include: {
      membership: { include: { plan: true } },
      weights: { orderBy: { loggedAt: "desc" }, take: 8 },
      logs: { orderBy: { performedAt: "desc" }, take: 8 },
      checkins: { orderBy: { at: "desc" }, take: 8 },
      plans: { where: { isTemplate: false }, orderBy: { createdAt: "desc" }, take: 1, include: { days: { include: { exercises: { orderBy: { order: "asc" } } }, orderBy: { order: "asc" } } } },
    },
  });
  if (!member || member.role !== "MEMBER") notFound();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{member.name}</h1>
      <form action={trainerAssignPlanAction}>
        <input type="hidden" name="userId" value={member.id} />
        <button className="btn btn-gold" type="submit">{tx(lang, "Create workout plan", "వ్యాయామ ప్లాన్")}</button>
      </form>
      <p className="text-mute">{member.goal} · {member.level} · BMI {bmi(member.weightKg, member.heightCm) ?? "—"}</p>
      <section className="card p-4">
        <h2 className="text-xl font-bold">{tx(lang, "Exercise instructions", "వ్యాయామ సూచనలు")}</h2>
        {(member.plans[0]?.days ?? []).flatMap((day) => day.exercises).map((exercise) => (
          <form key={exercise.id} action={trainerEditExerciseAction} className="mt-3 grid gap-2">
            <p className="font-bold">{exercise.nameEn}</p>
            <input type="hidden" name="id" value={exercise.id} />
            <input className="field" name="sets" type="number" defaultValue={exercise.sets} />
            <input className="field" name="reps" defaultValue={exercise.reps} />
            <textarea className="field" name="instruction" rows={2} defaultValue={exercise.instruction} placeholder="Instruction" />
            <button className="btn btn-ghost" type="submit">{tx(lang, "Save exercise", "సేవ్")}</button>
          </form>
        ))}
      </section>
      <section className="card p-4">
        <h2 className="text-xl font-bold">{tx(lang, "Recent training", "ఇటీవలి వ్యాయామం")}</h2>
        <ul className="mt-2 text-sm">
          {member.logs.map((log) => <li key={log.id}>{log.nameEn} · {log.sets}×{log.reps} · {log.weightKg} kg</li>)}
        </ul>
      </section>
      <section className="card p-4">
        <h2 className="text-xl font-bold">{tx(lang, "Attendance", "హాజరు")}</h2>
        <ul className="mt-2 text-sm">
          {member.checkins.map((row) => <li key={row.id}>{row.at.toISOString().slice(0, 10)}</li>)}
        </ul>
      </section>
    </div>
  );
}

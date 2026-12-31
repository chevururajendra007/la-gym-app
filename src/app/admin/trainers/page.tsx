import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function TrainersPage() {
  await requireAdmin();
  const lang = await getLang();
  const trainers = await prisma.user.findMany({ where: { role: "TRAINER" }, orderBy: { name: "asc" } });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">{tx(lang, "Trainers", "ట్రైనర్లు")}</h1>
      <ul className="mt-4 flex flex-col gap-2">
        {trainers.map((trainer) => (
          <li key={trainer.id} className="card px-4 py-3">
            <p className="font-bold">{trainer.name} {trainer.isDemo ? <span className="badge-demo">Demo</span> : null}</p>
            <p className="text-sm text-mute">{trainer.email} · {trainer.phone}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

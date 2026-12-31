import { appointmentDecisionAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function AdminAppointments() {
  await requireAdmin();
  const lang = await getLang();
  const rows = await prisma.appointment.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 40 });
  const pending = rows.filter((row) => row.status === "PENDING");
  const rest = rows.filter((row) => row.status !== "PENDING");
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Appointments", "అపాయింట్‌మెంట్లు")}</h1>
      <ul className="flex flex-col gap-2">
        {pending.map((row) => (
          <li key={row.id} className="card p-4">
            <p className="font-bold">{row.user.name} · {row.type}</p>
            <p>{formatWhen(row.whenAt)}</p>
            {row.note ? <p className="text-sm text-mute">{row.note}</p> : null}
            <div className="mt-2 flex gap-2">
              <form action={appointmentDecisionAction}><input type="hidden" name="id" value={row.id} /><input type="hidden" name="status" value="ACCEPTED" /><button className="btn btn-gold" type="submit">{tx(lang, "Accept", "అంగీకరించు")}</button></form>
              <form action={appointmentDecisionAction}><input type="hidden" name="id" value={row.id} /><input type="hidden" name="status" value="DECLINED" /><button className="btn btn-ghost" type="submit">{tx(lang, "Decline", "వద్దు")}</button></form>
            </div>
          </li>
        ))}
        {pending.length === 0 ? <li className="text-mute">{tx(lang, "No pending requests.", "పెండింగ్ అభ్యర్థనలు లేవు.")}</li> : null}
      </ul>
      <h2 className="text-xl font-bold">{tx(lang, "History", "చరిత్ర")}</h2>
      <ul className="flex flex-col gap-2 text-sm">
        {rest.map((row) => <li key={row.id} className="card px-4 py-3">{row.user.name} · {row.type} · {formatWhen(row.whenAt)} · {row.status}</li>)}
      </ul>
    </div>
  );
}

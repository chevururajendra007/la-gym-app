import { requestAppointmentAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatWhen, kolkataParts } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { canBookTrainer, tierOf } from "@/lib/tiers";

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<{ sent?: string; wa?: string; error?: string }> }) {
  const user = await requireUser();
  const lang = await getLang();
  const query = await searchParams;
  const rows = await prisma.appointment.findMany({ where: { userId: user.id }, orderBy: { whenAt: "desc" }, take: 12 });
  const trainerOk = canBookTrainer(tierOf(user.membership, user.role));
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Book a visit", "విజిట్ బుక్")}</h1>
      <p className="text-mute">{tx(lang, "This sends WhatsApp to the gym and puts the request in the desk inbox.", "ఇది జిమ్‌కు WhatsApp పంపుతుంది, డెస్క్ ఇన్‌బాక్స్‌లో కూడా పెడుతుంది.")}</p>
      {query.sent && query.wa ? <a className="btn btn-gold" href={query.wa}>{tx(lang, "Open WhatsApp message", "WhatsApp సందేశం తెరవండి")}</a> : null}
      <form action={requestAppointmentAction} className="card grid gap-3 p-4">
        <label className="label" htmlFor="type">{tx(lang, "Type", "రకం")}</label>
        <select className="field" id="type" name="type">
          <option value="VISIT">{tx(lang, "Visit", "విజిట్")}</option>
          {trainerOk ? <option value="PT">PT</option> : null}
        </select>
        <label className="label" htmlFor="date">{tx(lang, "Date", "తేదీ")}</label>
        <input className="field" id="date" name="date" type="date" required defaultValue={kolkataParts().date} />
        <label className="label" htmlFor="time">{tx(lang, "Time", "సమయం")}</label>
        <input className="field" id="time" name="time" type="time" required defaultValue="18:00" />
        <label className="label" htmlFor="note">{tx(lang, "Note", "నోట్")}</label>
        <textarea className="field" id="note" name="note" rows={3} />
        <button className="btn btn-gold" type="submit">{tx(lang, "Request", "అడగండి")}</button>
      </form>
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.id} className="card px-4 py-3">
            <p className="font-bold">{row.type === "PT" ? "PT" : tx(lang, "Visit", "విజిట్")} · {formatWhen(row.whenAt)}</p>
            <p className="text-sm text-gold">{row.status}</p>
            {row.note ? <p className="text-sm text-mute">{row.note}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

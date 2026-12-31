import { confirmPaymentAction, manualFeeAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatWhen, inr } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function FeesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const lang = await getLang();
  const query = await searchParams;
  const now = new Date();
  const [members, plans, pending, recent] = await Promise.all([
    prisma.user.findMany({ where: { role: "MEMBER" }, orderBy: { name: "asc" }, include: { membership: { include: { plan: true } } } }),
    prisma.plan.findMany({ orderBy: { sort: "asc" } }),
    prisma.payment.findMany({ where: { status: "PENDING" }, include: { user: true, plan: true }, orderBy: { createdAt: "desc" } }),
    prisma.payment.findMany({ where: { status: "CONFIRMED" }, include: { user: true, plan: true }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Fees", "ఫీజులు")}</h1>
      <p className="text-sm text-mute">Reconciliation: pending claims stay pending until you confirm them. Razorpay payments confirm only after signature verification.</p>
      {query.saved ? <p className="text-good">{tx(lang, "Saved.", "సేవ్ అయింది.")}</p> : null}
      <section>
        <h2 className="text-xl font-bold">{tx(lang, "Waiting for you", "మీ నిర్ధారణ కోసం")}</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {pending.map((payment) => (
            <li key={payment.id} className="card flex flex-wrap items-center justify-between gap-2 p-4">
              <div>
                <p className="font-bold">{payment.user.name} · {inr(payment.amountInr)}</p>
                <p className="text-sm text-mute">{payment.plan?.nameEn} · {payment.method} · {formatWhen(payment.createdAt)}</p>
              </div>
              <div className="flex gap-2">
                <form action={confirmPaymentAction}><input type="hidden" name="id" value={payment.id} /><input type="hidden" name="decision" value="confirm" /><button className="btn btn-gold" type="submit">{tx(lang, "Confirm", "నిర్ధారించు")}</button></form>
                <form action={confirmPaymentAction}><input type="hidden" name="id" value={payment.id} /><input type="hidden" name="decision" value="reject" /><button className="btn btn-ghost" type="submit">{tx(lang, "Reject", "వద్దు")}</button></form>
              </div>
            </li>
          ))}
          {pending.length === 0 ? <li className="text-mute">{tx(lang, "No payment claims.", "చెల్లింపు అభ్యర్థనలు లేవు.")}</li> : null}
        </ul>
      </section>
      <section className="card p-4">
        <h2 className="font-bold">{tx(lang, "Add a desk payment", "డెస్క్ చెల్లింపు")}</h2>
        <form action={manualFeeAction} className="mt-3 grid gap-3 md:grid-cols-2">
          <select className="field" name="userId" required aria-label="Member">
            {members.map((member) => <option key={member.id} value={member.id}>{member.name} · {member.phone}</option>)}
          </select>
          <select className="field" name="planId" required aria-label="Plan">
            {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.nameEn} · ₹{plan.priceInr}</option>)}
          </select>
          <select className="field" name="method" defaultValue="CASH" aria-label="Method">
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="PHONEPE">PhonePe</option>
          </select>
          <input className="field" name="amountInr" type="number" placeholder={tx(lang, "Amount, optional", "మొత్తం")} aria-label="Amount" />
          <button className="btn btn-gold" type="submit">{tx(lang, "Save payment", "చెల్లింపు సేవ్")}</button>
        </form>
      </section>
      <section>
        <h2 className="text-xl font-bold">{tx(lang, "Who is on what", "ఎవరికి ఏ ప్లాన్")}</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {members.map((member) => {
            const end = member.membership?.endDate;
            const overdue = member.membership?.status === "ACTIVE" && end && end < now;
            return (
              <li key={member.id} className="card px-4 py-3">
                <p className="font-bold">{member.name}</p>
                <p className="text-sm text-mute">
                  {member.membership?.status} {member.membership?.plan ? `· ${member.membership.plan.nameEn} · ${inr(member.membership.plan.priceInr)}` : ""}
                  {end ? ` · ${formatWhen(end)}` : ""}
                  {overdue ? ` · ${tx(lang, "overdue", "బకాయి")}` : ""}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-bold">{tx(lang, "Recent confirmed", "ఇటీవల నిర్ధారణ")}</h2>
        <ul className="mt-2 text-sm text-mute">
          {recent.map((payment) => <li key={payment.id}>{payment.user.name} · {inr(payment.amountInr)} · {payment.method}</li>)}
        </ul>
      </section>
    </div>
  );
}

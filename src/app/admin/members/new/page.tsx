import { addMemberAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function NewMemberPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const lang = await getLang();
  const query = await searchParams;
  const plans = await prisma.plan.findMany({ orderBy: { sort: "asc" } });
  return (
    <div>
      <h1 className="text-4xl font-extrabold">{tx(lang, "Walk-in", "వాక్-ఇన్")}</h1>
      {query.error ? <p className="mt-2 text-bad">{tx(lang, "Need a name and a new phone number.", "పేరు, కొత్త ఫోన్ కావాలి.")}</p> : null}
      <form action={addMemberAction} className="mt-4 grid gap-3">
        <input className="field" name="name" required placeholder={tx(lang, "Name", "పేరు")} aria-label="Name" />
        <input className="field" name="phone" required placeholder={tx(lang, "Phone", "ఫోన్")} aria-label="Phone" />
        <input className="field" name="email" placeholder={tx(lang, "Email", "ఈమెయిల్")} aria-label="Email" />
        <input className="field" name="age" type="number" placeholder={tx(lang, "Age", "వయసు")} aria-label="Age" />
        <select className="field" name="goal" defaultValue="HEALTH" aria-label="Goal">
          <option value="HEALTH">Health</option>
          <option value="FAT_LOSS">Fat loss</option>
          <option value="MUSCLE">Muscle</option>
          <option value="STRENGTH">Strength</option>
        </select>
        <select className="field" name="level" defaultValue="BEGINNER" aria-label="Level">
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
        <select className="field" name="planId" defaultValue="" aria-label="Plan">
          <option value="">{tx(lang, "Trial only", "ట్రయల్ మాత్రమే")}</option>
          {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.nameEn} · ₹{plan.priceInr}</option>)}
        </select>
        <select className="field" name="method" defaultValue="CASH" aria-label="Method">
          <option value="CASH">Cash</option>
          <option value="UPI">UPI</option>
          <option value="PHONEPE">PhonePe</option>
        </select>
        <button className="btn btn-gold" type="submit">{tx(lang, "Add member", "సభ్యుడిని చేర్చు")}</button>
      </form>
    </div>
  );
}

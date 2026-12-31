import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { claimPaidAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { GYM, inr, upiLink } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

export default async function PayPlan({ params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  const user = await requireUser();
  const lang = await getLang();
  const [plan, settings] = await Promise.all([
    prisma.plan.findUnique({ where: { id: planId } }),
    getSettings(),
  ]);
  if (!plan) notFound();
  const link = upiLink(settings.upiId, plan.priceInr);
  const qr = await QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: "#1a1208", light: "#fff8ef" } });
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{lang === "te" ? plan.nameTe : plan.nameEn}</h1>
      <p className="text-5xl font-extrabold text-gold">{inr(plan.priceInr)}</p>
      <section className="card p-4 text-center">
        <img src={qr} alt={tx(lang, `UPI QR for ${inr(plan.priceInr)}`, `${inr(plan.priceInr)} యూపీఐ క్యూఆర్`)} className="mx-auto w-64 rounded-2xl" />
        <p className="mt-3 font-bold">{settings.upiId}</p>
        <p>{tx(lang, "Payee: La Gym / Prasanna Kumar", "పేరు: లా జిమ్ / ప్రసన్న కుమార్")}</p>
        <p className="text-sm text-mute">{tx(lang, `Pay ${GYM.phoneDisplay} on PhonePe, then tap the button below.`, `${GYM.phoneDisplay}కు ఫోన్‌పేలో చెల్లించి కింద బటన్ నొక్కండి.`)}</p>
        <a className="btn btn-gold mt-4 w-full" href={link}>{tx(lang, "Pay with PhonePe", "ఫోన్‌పేతో చెల్లించు")}</a>
      </section>
      <form action={claimPaidAction}>
        <input type="hidden" name="planId" value={plan.id} />
        <button className="btn btn-ghost w-full" type="submit">{tx(lang, "I have paid", "నేను చెల్లించాను")}</button>
      </form>
      <p className="text-sm text-mute">{tx(lang, "Nothing is marked paid until the desk confirms. You stay on the trial until then.", "డెస్క్ నిర్ధారించే వరకు చెల్లింపు అయినట్టు కాదు. అప్పటి వరకు ట్రయల్ అలాగే ఉంటుంది.")}</p>
      <p className="sr-only">{user.name}</p>
    </div>
  );
}

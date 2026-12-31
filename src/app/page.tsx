import Link from "next/link";
import { InstallPrompt, PublicHeader } from "@/components/chrome";
import { prisma } from "@/lib/db";
import { GYM, inr, waLink } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function HomePage() {
  const lang = await getLang();
  const [plans, equipment] = await Promise.all([
    prisma.plan.findMany({ where: { active: true }, orderBy: { sort: "asc" } }),
    prisma.equipment.findMany({ orderBy: { sort: "asc" }, take: 8 }),
  ]);
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-6xl px-4 pb-16">
        <InstallPrompt lang={lang} />
        <section className="py-10 md:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-gold">{tx(lang, GYM.locationEn, GYM.locationTe)}</p>
          <h1 className="mt-3 max-w-3xl text-5xl font-extrabold leading-[0.95] md:text-7xl">
            {tx(lang, "Train on the machines that are actually here.", "ఇక్కడ ఉన్న మెషిన్ల మీదే వ్యాయామం.")}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-mute">
            {tx(lang, "La Gym. Ten days free. A coach that speaks Telugu and English. PhonePe when you are ready.", "లా జిమ్. పది రోజులు ఉచితం. తెలుగు, ఇంగ్లీషు మాట్లాడే కోచ్. సిద్ధమైతే ఫోన్‌పే.")}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn btn-gold" href="/signup">{tx(lang, "Start 10-day trial", "10 రోజుల ట్రయల్")}</Link>
            <Link className="btn btn-ghost" href="/plans">{tx(lang, "See plans", "ప్లాన్లు")}</Link>
            <a className="btn btn-ghost" href={waLink(GYM.whatsapp, "Hello La Gym")}>WhatsApp</a>
          </div>
        </section>
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <Link key={plan.id} href="/plans" className="card p-4">
              <p className="text-mute">{lang === "te" ? plan.nameTe : plan.nameEn}</p>
              <p className="mt-1 text-3xl font-extrabold text-gold">{inr(plan.priceInr)}</p>
            </Link>
          ))}
        </section>
        <section className="mt-12">
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-3xl font-extrabold">{tx(lang, "On the floor", "ఫ్లోర్ మీద")}</h2>
            <Link className="text-gold" href="/equipment">{tx(lang, "All equipment", "అన్ని పరికరాలు")}</Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {equipment.map((item) => (
              <li key={item.id}>
                <Link href={`/equipment/${item.slug}`} className="block overflow-hidden rounded-2xl border border-gold/20">
                  <img src={item.photo} alt={lang === "te" ? item.nameTe : item.nameEn} className="aspect-[4/3] w-full object-cover" />
                  <p className="bg-card px-3 py-2 text-sm font-semibold">{lang === "te" ? item.nameTe : item.nameEn}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="mt-12 grid items-center gap-6 rounded-[2rem] border border-gold/20 bg-card p-5 md:grid-cols-[180px_1fr]">
          <img src="/owner/prasanna-kumar.jpg" alt="Prasanna Kumar" className="mx-auto h-52 w-40 rounded-2xl object-cover" />
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-gold">{tx(lang, "Owner", "యజమాని")}</p>
            <h2 className="text-3xl font-extrabold">Prasanna Kumar</h2>
            <p className="mt-2 text-mute">{tx(lang, GYM.locationEn, GYM.locationTe)}</p>
            <a className="btn btn-gold mt-4" href={`tel:${GYM.phone}`}>{GYM.phoneDisplay}</a>
          </div>
        </section>
        <section className="mt-8 rounded-[2rem] bg-[#12382c] p-6 text-[#fff8ef]">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#ef6c1a]">Sharvai Kitchen</p>
          <h2 className="mt-2 text-3xl font-extrabold">{tx(lang, "High-protein grill and tandoori.", "హై ప్రోటీన్ గ్రిల్, తందూరి.")}</h2>
          <p className="mt-2 max-w-xl text-[#d7e6df]">{tx(lang, "Door delivery and takeaway from NCR Nagar. Order in the app, then on WhatsApp.", "NCR నగర్ నుంచి డోర్ డెలివరీ, టేక్‌అవే. యాప్‌లో ఆర్డర్, తర్వాత WhatsApp.")}</p>
          <Link className="btn btn-leaf mt-4" href="/kitchen">{tx(lang, "Open the kitchen", "కిచెన్ తెరవండి")}</Link>
        </section>
      </main>
    </div>
  );
}

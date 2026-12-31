import Link from "next/link";
import { MenuBrowser } from "@/components/kitchen-client";
import { LangToggle } from "@/components/chrome";
import { currentUser } from "@/lib/auth";
import { KITCHEN, WHY_GRILL, proteinTarget } from "@/lib/kitchen";
import { pricedMenu } from "@/lib/menu";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Sharvai Kitchen" };

export default async function KitchenPage() {
  const lang = await getLang();
  const user = await currentUser();
  const target = proteinTarget(user?.goal ?? "HEALTH", user?.weightKg ?? null);
  const menu = await pricedMenu();
  return (
    <div className="min-h-screen bg-[#fff8ef] text-[#14241c]">
      <header className="flex items-center justify-between bg-[#12382c] px-4 py-3 text-[#fff8ef]">
        <Link href="/" className="font-extrabold">LA GYM</Link>
        <LangToggle lang={lang} />
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-6">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#ef6c1a]">{KITCHEN.name}</p>
        <h1 className="mt-1 text-4xl font-extrabold text-[#12382c]">{lang === "te" ? KITCHEN.taglineTe : KITCHEN.taglineEn}</h1>
        <p className="mt-2">{lang === "te" ? KITCHEN.mottoTe : KITCHEN.mottoEn}</p>
        <p className="mt-1 text-sm">{tx(lang, `Chef ${KITCHEN.chefEn} · ${KITCHEN.areaEn} · door delivery and takeaway`, `షెఫ్ ${KITCHEN.chefTe} · ${KITCHEN.areaTe} · డోర్ డెలివరీ, టేక్‌అవే`)}</p>
        <p className="mt-1 font-semibold">
          <a href={`tel:${KITCHEN.phones[0].tel}`}>{KITCHEN.phones[0].display}</a>
          {" · "}
          <a href={`tel:${KITCHEN.phones[1].tel}`}>{KITCHEN.phones[1].display}</a>
        </p>
        <div className="mt-4 rounded-3xl bg-[#12382c] p-4 text-[#fff8ef]">
          <p className="font-bold">{target ? tx(lang, `Protein guide today: about ${target.grams} g`, `ఈ రోజు ప్రోటీన్ లక్ష్యం: సుమారు ${target.grams} గ్రా`) : tx(lang, "Log in and add your weight for a protein guide.", "ప్రోటీన్ లక్ష్యానికి లాగిన్ అయి బరువు పెట్టండి.")}</p>
          <p className="mt-1 text-sm text-[#d7e6df]">{tx(lang, "A general gym guide from your goal and weight. Not medical advice. Grams below are only where the poster lists them.", "మీ లక్ష్యం, బరువు నుంచి ఒక సాధారణ లెక్క. వైద్య సలహా కాదు. పోస్టర్‌లో ఉన్న గ్రాములు మాత్రమే చూపిస్తాం.")}</p>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {["/kitchen/poster-menu.jpg", "/kitchen/poster-dosa.jpg", "/kitchen/poster-no-plastic.jpg"].map((src) => (
            <img key={src} src={src} alt={tx(lang, "Sharvai Kitchen poster", "షార్వాయ్ కిచెన్ పోస్టర్")} className="w-full rounded-2xl" />
          ))}
        </div>
        <section className="mt-8">
          <h2 className="text-2xl font-extrabold text-[#12382c]">{tx(lang, "Why grill and tandoori? No deep-fried oil.", "గ్రిల్, తందూరి ఎందుకు? నూనెలో వేయించము.")}</h2>
          <ul className="mt-3 grid gap-2 md:grid-cols-2">
            {WHY_GRILL.map((item) => (
              <li key={item.en} className="rounded-2xl bg-[#12382c] px-4 py-3 text-[#fff8ef]">{lang === "te" ? item.te : item.en}</li>
            ))}
          </ul>
        </section>
        <section className="mt-8 rounded-3xl border-2 border-[#ef6c1a] bg-white p-5">
          <h2 className="text-2xl font-extrabold text-[#12382c]">FIT 30</h2>
          <p className="mt-2">{tx(lang, "A 30-day pattern of breakfast, lunch and dinner from this kitchen. No diet powders and no juices. The poster does not list a separate price — ask on WhatsApp.", "30 రోజులు బ్రేక్‌ఫాస్ట్, లంచ్, డిన్నర్. పౌడర్లు లేవు, జ్యూస్‌లు లేవు. పోస్టర్‌లో వేరే ధర లేదు. WhatsAppలో అడగండి.")}</p>
          <a className="btn btn-leaf mt-3" href="https://wa.me/918639201994?text=FIT%2030">{tx(lang, "Ask about Fit 30", "Fit 30 అడగండి")}</a>
        </section>
        <section className="mt-6 grid gap-3 md:grid-cols-3">
          <p className="rounded-2xl bg-[#ef6c1a] p-4 font-bold text-[#1a0d05]">{tx(lang, "₹50 off the first order", "మొదటి ఆర్డర్‌కు ₹50 తగ్గింపు")}</p>
          <p className="rounded-2xl bg-[#12382c] p-4 font-bold text-white">{tx(lang, "10% off if you book a day ahead", "ముందు రోజు బుక్ చేస్తే 10% తగ్గింపు")}</p>
          <p className="rounded-2xl bg-white p-4 font-bold text-[#12382c]">{tx(lang, "Free sample. Pay cash or PhonePe when it arrives.", "ఫ్రీ శాంపిల్. డబ్బులు చేతికి అందాకే, క్యాష్ / ఫోన్‌పే.")}</p>
        </section>
        <div className="mt-8">
          <MenuBrowser lang={lang} target={target?.grams ?? null} menu={menu} />
        </div>
      </main>
    </div>
  );
}

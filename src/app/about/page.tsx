import Link from "next/link";
import { PublicHeader } from "@/components/chrome";
import { prisma } from "@/lib/db";
import { GYM, waLink } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const lang = await getLang();
  const [settings, equipment] = await Promise.all([
    getSettings(),
    prisma.equipment.findMany({ orderBy: { sort: "asc" }, take: 6 }),
  ]);
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-sm uppercase tracking-[0.18em] text-gold">La Gym</p>
        <h1 className="mt-2 text-4xl font-extrabold">{tx(lang, "A neighbourhood gym.", "ఊరి జిమ్.")}</h1>
        <p className="mt-3 text-lg text-mute">{tx(lang, GYM.locationEn, GYM.locationTe)}</p>
        <img src="/owner/prasanna-kumar.jpg" alt="Prasanna Kumar" className="mt-6 h-80 w-full rounded-[2rem] object-cover object-top" />
        <h2 className="mt-4 text-2xl font-bold">Prasanna Kumar</h2>
        <p className="text-mute">{tx(lang, "Owner", "యజమాని")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a className="btn btn-gold" href={`tel:${settings.whatsapp}`}>{settings.whatsapp}</a>
          <a className="btn btn-ghost" href={waLink(`91${settings.whatsapp}`, "Hello La Gym")}>WhatsApp</a>
        </div>
        <p className="card mt-6 p-4">{tx(lang, "Hours", "గంటలు")}: {lang === "te" ? settings.hoursTe : settings.hoursEn}</p>
        <h2 className="mt-8 text-2xl font-bold">{tx(lang, "A look at the floor", "ఫ్లోర్ చూడండి")}</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3">
          {equipment.map((item) => (
            <li key={item.id}>
              <Link href={`/equipment/${item.slug}`}>
                <img src={item.photo} alt={lang === "te" ? item.nameTe : item.nameEn} className="aspect-[4/3] w-full rounded-2xl object-cover" />
                <p className="mt-1 text-sm font-semibold">{lang === "te" ? item.nameTe : item.nameEn}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

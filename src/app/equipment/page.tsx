import Link from "next/link";
import { PublicHeader } from "@/components/chrome";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Equipment" };

export default async function EquipmentPage() {
  const lang = await getLang();
  const items = await prisma.equipment.findMany({ orderBy: { sort: "asc" } });
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-4xl font-extrabold">{tx(lang, "The real machines", "నిజమైన మెషిన్లు")}</h1>
        <p className="mt-2 max-w-xl text-mute">{tx(lang, "Photos from this gym. Tap one for muscles, cues and a form video.", "ఈ జిమ్ ఫోటోలు. కండరాలు, చిట్కాలు, వీడియో కోసం నొక్కండి.")}</p>
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={`/equipment/${item.slug}`} className="card block overflow-hidden">
                <img src={item.photo} alt={lang === "te" ? item.nameTe : item.nameEn} className="aspect-[4/3] w-full object-cover" />
                <div className="p-4">
                  <p className="text-xs uppercase tracking-wider text-gold">{item.category}</p>
                  <h2 className="text-xl font-bold">{lang === "te" ? item.nameTe : item.nameEn}</h2>
                  <p className="text-sm text-mute">{lang === "te" ? item.musclesTe : item.musclesEn}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

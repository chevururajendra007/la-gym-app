import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/chrome";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function EquipmentDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  const item = await prisma.equipment.findUnique({ where: { slug } });
  if (!item) notFound();
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-3xl px-4 py-6">
        <Link href="/equipment" className="text-gold">{tx(lang, "All equipment", "అన్ని పరికరాలు")}</Link>
        <img src={item.photo} alt={lang === "te" ? item.nameTe : item.nameEn} className="mt-3 aspect-[4/3] w-full rounded-[2rem] object-cover" />
        <h1 className="mt-4 text-4xl font-extrabold">{lang === "te" ? item.nameTe : item.nameEn}</h1>
        <p className="mt-2 text-lg">{lang === "te" ? item.musclesTe : item.musclesEn}</p>
        <p className="mt-3 text-mute">{lang === "te" ? item.cuesTe : item.cuesEn}</p>
        <h2 className="mt-6 text-xl font-bold">{tx(lang, "How to use it", "ఎలా వాడాలి")}</h2>
        <p className="mt-2">{item.purposeEn || item.cuesEn}</p>
        <p className="mt-2 text-mute">{item.setsReps || tx(lang, "Start light. Add load only when the movement is smooth.", "తేలికగా మొదలుపెట్టండి.")}</p>
        <div className="card mt-4 p-4">
          <p className="font-bold">{tx(lang, "Demonstration coming soon", "డెమో త్వరలో")}</p>
          <p className="mt-1 text-sm text-mute">{tx(lang, "A real demonstration clip is not published for this machine yet. The photo above is the gym's own machine, not a demonstration.", "ఈ మెషిన్‌కు ఇంకా డెమో క్లిప్ లేదు. పై ఫోటో జిమ్ మెషిన్ మాత్రమే.")}</p>
        </div>
      </main>
    </div>
  );
}

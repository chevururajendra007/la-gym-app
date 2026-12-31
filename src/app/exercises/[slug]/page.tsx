import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/chrome";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function ExerciseDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = await getLang();
  const item = await prisma.exercise.findUnique({ where: { slug } });
  if (!item) notFound();
  const machine = item.equipmentSlug
    ? await prisma.equipment.findUnique({ where: { slug: item.equipmentSlug } })
    : null;
  const licensed = item.demoStatus === "licensed" && item.demoUrl && !item.demoUrl.includes("youtube");
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-3xl px-4 py-6">
        <Link href="/exercises" className="text-gold">{tx(lang, "All exercises", "అన్ని వ్యాయామాలు")}</Link>
        <h1 className="mt-3 text-4xl font-extrabold">{lang === "te" ? item.nameTe : item.nameEn}</h1>
        <p className="mt-2">{item.musclesEn}</p>
        {machine ? <img src={machine.photo} alt={machine.nameEn} className="mt-4 aspect-[4/3] w-full rounded-[2rem] object-cover" /> : null}
        {machine ? <p className="mt-2 text-sm text-mute">{tx(lang, "Photo of the gym machine. This photo is not the demonstration.", "జిమ్ మెషిన్ ఫోటో. ఇది డెమో కాదు.")}</p> : null}
        <section className="card mt-4 p-4">
          {licensed ? (
            <video className="w-full rounded-2xl" src={item.demoUrl} controls playsInline />
          ) : (
            <>
              <p className="font-bold">{tx(lang, "Demonstration coming soon", "డెమో త్వరలో")}</p>
              <p className="mt-1 text-sm text-mute">{tx(lang, "No licensed clip is stored for this exercise yet.", "ఈ వ్యాయామానికి ఇంకా లైసెన్స్ క్లిప్ లేదు.")}</p>
            </>
          )}
          {licensed ? <p className="mt-2 text-sm text-mute">{item.demoSource} · {item.demoLicense}</p> : null}
        </section>
        <h2 className="mt-6 text-xl font-bold">{tx(lang, "Start", "మొదలు")}</h2>
        <p className="mt-2">{item.startEn}</p>
        <h2 className="mt-4 text-xl font-bold">{tx(lang, "Movement", "కదలిక")}</h2>
        <p className="mt-2">{item.moveEn}</p>
        <h2 className="mt-4 text-xl font-bold">{tx(lang, "Finish", "ముగింపు")}</h2>
        <p className="mt-2">{item.finishEn}</p>
        <p className="mt-4 text-mute">{item.viewNote}</p>
        <h2 className="mt-4 text-xl font-bold">{tx(lang, "Breathing", "శ్వాస")}</h2>
        <p className="mt-2">{item.breathingEn}</p>
        <h2 className="mt-4 text-xl font-bold">{tx(lang, "Posture", "భంగిమ")}</h2>
        <p className="mt-2">{item.postureEn}</p>
        <h2 className="mt-4 text-xl font-bold">{tx(lang, "Mistakes", "తప్పులు")}</h2>
        <p className="mt-2">{item.mistakesEn}</p>
        <h2 className="mt-4 text-xl font-bold">{tx(lang, "Safety", "భద్రత")}</h2>
        <p className="mt-2">{item.safetyEn}</p>
      </main>
    </div>
  );
}

import Link from "next/link";
import { PublicHeader } from "@/components/chrome";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function ExerciseLibrary() {
  const lang = await getLang();
  const exercises = await prisma.exercise.findMany({ orderBy: { sort: "asc" } });
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-4xl font-extrabold">{tx(lang, "Exercise library", "వ్యాయామ లైబ్రరీ")}</h1>
        <p className="mt-2 text-mute">{tx(lang, "Each exercise uses this gym's machines. A demonstration clip is shown only when a licensed clip is stored.", "ప్రతి వ్యాయామం ఈ జిమ్ మెషిన్లతో. లైసెన్స్ ఉన్న క్లిప్ ఉన్నప్పుడే డెమో కనిపిస్తుంది.")}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {exercises.map((item) => (
            <li key={item.id}>
              <Link className="card block p-4" href={`/exercises/${item.slug}`}>
                <p className="font-bold">{lang === "te" ? item.nameTe : item.nameEn}</p>
                <p className="text-sm text-mute">{item.musclesEn}</p>
                <p className="mt-2 text-sm">{item.demoStatus === "licensed" ? tx(lang, "Licensed demo", "లైసెన్స్ డెమో") : tx(lang, "Demonstration coming soon", "డెమో త్వరలో")}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

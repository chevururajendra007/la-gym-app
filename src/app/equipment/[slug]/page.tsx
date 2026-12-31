import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/chrome";
import { VideoFrame } from "@/components/media";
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
        <h2 className="mt-6 text-xl font-bold">{tx(lang, "Form video", "ఫారం వీడియో")}</h2>
        <p className="mb-2 text-sm text-mute">{item.videoTitle} · {item.videoChannel}</p>
        <VideoFrame url={item.videoUrl} title={item.videoTitle} />
        <p className="mt-2 text-sm">
          <a className="text-gold" href={item.videoUrl}>{tx(lang, "Open on YouTube", "YouTubeలో తెరవండి")}</a>
        </p>
      </main>
    </div>
  );
}

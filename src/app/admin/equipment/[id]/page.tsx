import { notFound } from "next/navigation";
import { saveEquipmentAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function EditEquipment({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const lang = await getLang();
  const query = await searchParams;
  const item = await prisma.equipment.findUnique({ where: { id } });
  if (!item) notFound();
  return (
    <div>
      <h1 className="text-3xl font-extrabold">{item.nameEn}</h1>
      {query.saved ? <p className="text-good">{tx(lang, "Saved.", "సేవ్ అయింది.")}</p> : null}
      <img src={item.photo} alt="" className="mt-3 h-48 w-full rounded-2xl object-cover" />
      <form action={saveEquipmentAction} className="mt-4 grid gap-3">
        <input type="hidden" name="id" value={item.id} />
        <label className="label" htmlFor="nameEn">English name</label>
        <input className="field" id="nameEn" name="nameEn" defaultValue={item.nameEn} />
        <label className="label" htmlFor="nameTe">తెలుగు పేరు</label>
        <input className="field" id="nameTe" name="nameTe" defaultValue={item.nameTe} />
        <label className="label" htmlFor="musclesEn">Muscles</label>
        <input className="field" id="musclesEn" name="musclesEn" defaultValue={item.musclesEn} />
        <label className="label" htmlFor="musclesTe">కండరాలు</label>
        <input className="field" id="musclesTe" name="musclesTe" defaultValue={item.musclesTe} />
        <label className="label" htmlFor="cuesEn">Cues</label>
        <textarea className="field" id="cuesEn" name="cuesEn" rows={3} defaultValue={item.cuesEn} />
        <label className="label" htmlFor="cuesTe">చిట్కాలు</label>
        <textarea className="field" id="cuesTe" name="cuesTe" rows={3} defaultValue={item.cuesTe} />
        <label className="label" htmlFor="videoUrl">YouTube URL</label>
        <input className="field" id="videoUrl" name="videoUrl" defaultValue={item.videoUrl} />
        <label className="label" htmlFor="videoTitle">Video title</label>
        <input className="field" id="videoTitle" name="videoTitle" defaultValue={item.videoTitle} />
        <label className="label" htmlFor="videoChannel">Channel</label>
        <input className="field" id="videoChannel" name="videoChannel" defaultValue={item.videoChannel} />
        <button className="btn btn-gold" type="submit">{tx(lang, "Save", "సేవ్")}</button>
      </form>
    </div>
  );
}

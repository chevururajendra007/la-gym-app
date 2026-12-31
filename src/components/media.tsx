import { youtubeId } from "@/lib/catalog";
import type { Lang } from "@/lib/gym";
import { tx } from "@/lib/i18n";
import Link from "next/link";

export function VideoFrame({ url, title }: { url: string; title: string }) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <iframe
      className="aspect-video w-full rounded-2xl bg-black"
      src={`https://www.youtube-nocookie.com/embed/${id}`}
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  );
}

export function Paywall({ lang, frozen = false }: { lang: Lang; frozen?: boolean }) {
  return (
    <section className="card p-5">
      <p className="text-sm uppercase tracking-[0.18em] text-gold">{frozen ? tx(lang, "Paused", "ఆపేశాం") : tx(lang, "Trial over", "ట్రయల్ అయిపోయింది")}</p>
      <h1 className="mt-2 text-3xl font-extrabold leading-tight">
        {frozen
          ? tx(lang, "Your membership is paused.", "మీ సభ్యత్వం ఆగి ఉంది.")
          : tx(lang, "Your 10 free days are over.", "మీ 10 ఉచిత రోజులు అయిపోయాయి.")}
      </h1>
      <p className="mt-3 text-mute">
        {frozen
          ? tx(lang, "WhatsApp Prasanna and he can open it again.", "ప్రసన్నకు WhatsApp చేయండి, మళ్లీ తెరిచేస్తారు.")
          : tx(lang, "Pick a plan and pay by PhonePe. The desk confirms it, then workouts and the coach open again.", "ఒక ప్లాన్ ఎంచుకుని ఫోన్‌పేలో చెల్లించండి. డెస్క్ నిర్ధారించాక వ్యాయామాలు, కోచ్ మళ్లీ తెరుచుకుంటాయి.")}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link className="btn btn-gold" href="/plans">{tx(lang, "See plans", "ప్లాన్లు")}</Link>
        <a className="btn btn-ghost" href="https://wa.me/918374833118">{tx(lang, "WhatsApp", "వాట్సాప్")}</a>
      </div>
    </section>
  );
}

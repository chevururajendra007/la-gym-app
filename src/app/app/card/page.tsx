import QRCode from "qrcode";
import { requireUser } from "@/lib/auth";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function MembershipCardPage() {
  const user = await requireUser();
  const lang = await getLang();
  const code = user.membershipCode || user.phone;
  const qr = await QRCode.toDataURL(`SMARTFIT:${code}`, { margin: 1, width: 280 });
  return (
    <div className="mx-auto max-w-md">
      <article className="card p-5">
        <p className="text-sm uppercase tracking-[0.18em] text-gold">SMARTFIT AI · La Gym</p>
        <h1 className="mt-2 text-3xl font-extrabold">{user.name}</h1>
        {user.isDemo ? <span className="badge-demo">Demo</span> : null}
        <p className="mt-2">{code}</p>
        <p className="text-mute">{user.membership?.status || "—"} {user.membership?.endDate ? `· ${user.membership.endDate.toISOString().slice(0, 10)}` : ""}</p>
        <img src={qr} alt={tx(lang, "Membership QR", "సభ్యత్వ క్యూఆర్")} className="mx-auto mt-4 w-56 rounded-2xl bg-white p-2" />
      </article>
    </div>
  );
}

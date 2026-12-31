import { saveSettingsAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const lang = await getLang();
  const query = await searchParams;
  const settings = await getSettings();
  return (
    <div>
      <h1 className="text-4xl font-extrabold">{tx(lang, "Settings", "సెట్టింగ్స్")}</h1>
      {query.saved ? <p className="text-good">{tx(lang, "Saved.", "సేవ్ అయింది.")}</p> : null}
      <form action={saveSettingsAction} className="mt-4 grid gap-3">
        <label className="label" htmlFor="upiId">UPI ID</label>
        <input className="field" id="upiId" name="upiId" defaultValue={settings.upiId} />
        <label className="label" htmlFor="whatsapp">{tx(lang, "WhatsApp number", "వాట్సాప్ నంబర్")}</label>
        <input className="field" id="whatsapp" name="whatsapp" defaultValue={settings.whatsapp} />
        <label className="label" htmlFor="hoursEn">{tx(lang, "Hours, English", "గంటలు, ఇంగ్లీషు")}</label>
        <input className="field" id="hoursEn" name="hoursEn" defaultValue={settings.hoursEn} />
        <label className="label" htmlFor="hoursTe">{tx(lang, "Hours, Telugu", "గంటలు, తెలుగు")}</label>
        <input className="field" id="hoursTe" name="hoursTe" defaultValue={settings.hoursTe} />
        <button className="btn btn-gold" type="submit">{tx(lang, "Save", "సేవ్")}</button>
      </form>
    </div>
  );
}

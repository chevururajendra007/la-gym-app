import { saveReminderSettingsAction, saveSettingsAction, wipeDemoAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getSettings } from "@/lib/settings";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const lang = await getLang();
  const query = await searchParams;
  const settings = await getSettings();
  const admin = await requireAdmin();
  const reminderDays = (await prisma.setting.findUnique({ where: { key: "reminderDays" } }))?.value || "7,3,1,0";
  const reminderTemplate = (await prisma.setting.findUnique({ where: { key: "reminderTemplate" } }))?.value || "Your La Gym membership needs attention.";
  const aiEnabled = (await prisma.setting.findUnique({ where: { key: "aiEnabled" } }))?.value !== "0";
  const aiFreeLimit = (await prisma.setting.findUnique({ where: { key: "aiFreeLimit" } }))?.value || "5";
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
      <form action={saveReminderSettingsAction} className="mt-6 grid gap-3">
        <h2 className="text-2xl font-bold">Reminders and AI</h2>
        <p className="text-sm text-mute">Email: {process.env.RESEND_API_KEY ? "configured" : "not configured"}. WhatsApp: {process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID ? "configured" : "not configured"}.</p>
        <label className="label" htmlFor="reminderDays">Reminder days before expiry, comma separated. Use 0 for expiry day and -1 for after.</label>
        <input className="field" id="reminderDays" name="reminderDays" defaultValue={reminderDays} />
        <label className="label" htmlFor="reminderTemplate">Message template</label>
        <textarea className="field" id="reminderTemplate" name="reminderTemplate" rows={3} defaultValue={reminderTemplate} />
        <label className="flex items-center gap-2"><input type="checkbox" name="aiEnabled" defaultChecked={aiEnabled} /> AI coach on</label>
        <label className="label" htmlFor="aiFreeLimit">Free-tier AI questions per day</label>
        <input className="field" id="aiFreeLimit" name="aiFreeLimit" type="number" defaultValue={aiFreeLimit} />
        <button className="btn btn-gold" type="submit">Save reminder settings</button>
      </form>
      {admin.role === "SUPER_ADMIN" ? (
        <form action={wipeDemoAction} className="mt-6">
          <button className="btn btn-ghost" type="submit">Wipe demo members</button>
          <p className="mt-2 text-sm text-mute">Deletes only demo member rows. Real members and demo staff logins stay.</p>
        </form>
      ) : null}
    </div>
  );
}

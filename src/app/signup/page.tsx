import { signupAction } from "@/lib/actions";
import { PublicHeader } from "@/components/chrome";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Start trial" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const lang = await getLang();
  const query = await searchParams;
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-md px-4 py-8">
        <h1 className="text-4xl font-extrabold">{tx(lang, "10 days, on the house", "10 రోజులు ఉచితం")}</h1>
        <p className="mt-2 text-mute">{tx(lang, "Workouts, the coach and bookings stay open for 10 days.", "10 రోజులు వ్యాయామాలు, కోచ్, బుకింగ్ తెరిచి ఉంటాయి.")}</p>
        {query.error ? <p className="mt-3 text-bad" role="alert">{tx(lang, "Check the name, a 10-digit phone and a password of 6 or more characters. The phone may already be registered.", "పేరు, 10 అంకెల ఫోన్, 6 అక్షరాల పాస్‌వర్డ్ చూడండి. ఫోన్ ఇప్పటికే ఉండొచ్చు.")}</p> : null}
        <form action={signupAction} className="mt-6 flex flex-col gap-3">
          <label className="label" htmlFor="name">{tx(lang, "Name", "పేరు")}</label>
          <input className="field" id="name" name="name" required />
          <label className="label" htmlFor="phone">{tx(lang, "Phone", "ఫోన్")}</label>
          <input className="field" id="phone" name="phone" inputMode="tel" required />
          <label className="label" htmlFor="email">{tx(lang, "Email, optional", "ఈమెయిల్, ఐచ్ఛికం")}</label>
          <input className="field" id="email" name="email" type="email" />
          <label className="label" htmlFor="password">{tx(lang, "Password", "పాస్‌వర్డ్")}</label>
          <input className="field" id="password" name="password" type="password" minLength={6} required />
          <label className="label" htmlFor="goal">{tx(lang, "Goal", "లక్ష్యం")}</label>
          <select className="field" id="goal" name="goal" defaultValue="HEALTH">
            <option value="FAT_LOSS">{tx(lang, "Fat loss", "కొవ్వు తగ్గడం")}</option>
            <option value="MUSCLE">{tx(lang, "Muscle", "కండ")}</option>
            <option value="STRENGTH">{tx(lang, "Strength", "బలం")}</option>
            <option value="HEALTH">{tx(lang, "General health", "మొత్తం ఆరోగ్యం")}</option>
          </select>
          <label className="label" htmlFor="planChoice">{tx(lang, "Start as", "ఎలా మొదలు")}</label>
          <select className="field" id="planChoice" name="planChoice" defaultValue="TRIAL">
            <option value="TRIAL">{tx(lang, "Trial", "ట్రయల్")}</option>
            <option value="FREE">{tx(lang, "Free, no trial", "ఉచితం, ట్రయల్ లేదు")}</option>
          </select>
          <button className="btn btn-gold" type="submit">{tx(lang, "Create account", "ఖాతా తెరువు")}</button>
        </form>
      </main>
    </div>
  );
}

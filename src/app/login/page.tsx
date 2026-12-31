import Link from "next/link";
import { loginAction } from "@/lib/actions";
import { PublicHeader } from "@/components/chrome";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const lang = await getLang();
  const query = await searchParams;
  return (
    <div className="gym-bg min-h-screen">
      <PublicHeader lang={lang} />
      <main id="main" className="mx-auto max-w-md px-4 py-8">
        <h1 className="text-4xl font-extrabold">{tx(lang, "Log in", "లాగిన్")}</h1>
        {query.error ? <p className="mt-3 text-bad" role="alert">{query.error === "rate" ? tx(lang, "Too many tries. Wait a few minutes.", "చాలా ప్రయత్నాలు. కాసేపు ఆగండి.") : tx(lang, "Phone, email or password did not match.", "ఫోన్, ఈమెయిల్ లేదా పాస్‌వర్డ్ సరిపోలలేదు.")}</p> : null}
        <form action={loginAction} className="mt-6 flex flex-col gap-3">
          <input type="hidden" name="next" value={query.next || ""} />
          <label className="label" htmlFor="ident">{tx(lang, "Phone or email", "ఫోన్ లేదా ఈమెయిల్")}</label>
          <input className="field" id="ident" name="ident" autoComplete="username" required />
          <label className="label" htmlFor="password">{tx(lang, "Password", "పాస్‌వర్డ్")}</label>
          <input className="field" id="password" name="password" type="password" autoComplete="current-password" required />
          <button className="btn btn-gold" type="submit">{tx(lang, "Log in", "లాగిన్")}</button>
        </form>
        <div className="card mt-6 p-4 text-sm">
          <p className="font-bold">{tx(lang, "Demo", "డెమో")}</p>
          <p className="mt-1">Super Admin · super@lagym.in · lagym-super</p>
          <p>Gym Admin · admin@lagym.in · lagym-admin</p>
          <p>Trainer · trainer@lagym.in · lagym-trainer</p>
          <p>Member · ravi@lagym.in · lagym-member</p>
          <p>{tx(lang, "Trial over", "ట్రయల్ అయిపోయింది")} · kiran@lagym.in · lagym-member</p>
        </div>
        <p className="mt-4"><Link className="text-gold" href="/signup">{tx(lang, "New here? Start the trial", "కొత్తవారా? ట్రయల్ మొదలుపెట్టండి")}</Link></p>
      </main>
    </div>
  );
}

import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { bmi, calorieTarget, proteinTarget } from "@/lib/nutrition";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function NutritionPage() {
  const user = await requireUser();
  const lang = await getLang();
  const calories = calorieTarget(user);
  const protein = proteinTarget(user.weightKg, user.goal);
  const bodyMass = bmi(user.weightKg, user.heightCm);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Nutrition", "పోషణ")}</h1>
      <p className="text-mute">{tx(lang, "Estimates from your profile. This is not medical advice.", "మీ ప్రొఫైల్ ఆధారంగా అంచనా. ఇది వైద్య సలహా కాదు.")}</p>
      <section className="grid gap-3 sm:grid-cols-3">
        <article className="card p-4"><p className="text-mute">BMI</p><p className="text-3xl font-extrabold">{bodyMass ?? "—"}</p></article>
        <article className="card p-4"><p className="text-mute">{tx(lang, "Calories / day", "రోజుకు కేలరీలు")}</p><p className="text-3xl font-extrabold">{calories ?? "—"}</p></article>
        <article className="card p-4"><p className="text-mute">{tx(lang, "Protein g / day", "రోజుకు ప్రోటీన్ గ్రా")}</p><p className="text-3xl font-extrabold">{protein ?? "—"}</p></article>
      </section>
      {!calories ? <p>{tx(lang, "Add age, height and weight on Profile to calculate targets.", "లక్ష్యాలు లెక్కించడానికి ప్రొఫైల్‌లో వయసు, ఎత్తు, బరువు ఇవ్వండి.")}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-gold" href="/kitchen">{tx(lang, "Sharvai Kitchen", "షార్వాయ్ కిచెన్")}</Link>
        <Link className="btn btn-ghost" href="/app/profile">{tx(lang, "Update profile", "ప్రొఫైల్ మార్చు")}</Link>
        <Link className="btn btn-ghost" href="/app/coach">{tx(lang, "Ask the coach", "కోచ్‌ను అడగండి")}</Link>
      </div>
    </div>
  );
}

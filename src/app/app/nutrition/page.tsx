import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { RECIPES } from "@/lib/recipes";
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
      <section>
        <h2 className="text-2xl font-bold">{tx(lang, "Recipes", "వంటకాలు")}</h2>
        <p className="text-sm text-mute">{tx(lang, "No dish photo is shown unless it is a real Sharvai poster crop. These recipes use a labelled placeholder.", "షార్వాయ్ పోస్టర్ క్రాప్ లేకపోతే ఫోటో చూపించము.")}</p>
        <ul className="mt-3 grid gap-3">
          {RECIPES.map((recipe) => (
            <li key={recipe.id} className="card p-4">
              <div className="flex h-28 items-center justify-center rounded-xl border border-line text-sm text-mute">{tx(lang, "Food photo coming soon", "ఫుడ్ ఫోటో త్వరలో")}</div>
              <h3 className="mt-3 text-xl font-bold">{recipe.nameEn}</h3>
              <p className="text-sm text-mute">{recipe.diet} · {recipe.minutes} min · about ₹{recipe.costInr}</p>
              <p className="mt-1 text-sm">{recipe.calories} kcal · P {recipe.protein}g · C {recipe.carbs}g · F {recipe.fat}g</p>
              <p className="mt-2 text-sm">{recipe.ingredients.join(", ")}</p>
              <ol className="mt-2 list-decimal pl-5 text-sm">{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            </li>
          ))}
        </ul>
      </section>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-gold" href="/kitchen">{tx(lang, "Sharvai Kitchen", "షార్వాయ్ కిచెన్")}</Link>
        <Link className="btn btn-ghost" href="/app/profile">{tx(lang, "Update profile", "ప్రొఫైల్ మార్చు")}</Link>
        <Link className="btn btn-ghost" href="/app/coach">{tx(lang, "Ask the coach", "కోచ్‌ను అడగండి")}</Link>
      </div>
    </div>
  );
}

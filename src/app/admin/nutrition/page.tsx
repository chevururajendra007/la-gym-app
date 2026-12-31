import { deleteDietPlanAction, deleteRecipeAction, saveDietPlanAction, saveRecipeAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { RECIPES } from "@/lib/recipes";
import { storageReady } from "@/lib/storage";
import { tx } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function AdminNutritionPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; edit?: string }> }) {
  await requireAdmin();
  const lang = await getLang();
  const query = await searchParams;
  const stored = await prisma.recipe.findMany({ orderBy: { nameEn: "asc" } });
  const recipes = stored.length ? stored : RECIPES.map((recipe) => ({
    ...recipe,
    ingredients: recipe.ingredients.join(", "),
    steps: recipe.steps.join(" "),
    photoUrl: "",
    active: true,
  }));
  const plans = await prisma.dietPlan.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 12 });
  const members = await prisma.user.findMany({ where: { role: "MEMBER" }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  const editing = stored.find((recipe) => recipe.id === query.edit);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-4xl font-extrabold">{tx(lang, "Nutrition", "పోషణ")}</h1>
      {query.saved ? <p className="text-good">Saved.</p> : null}
      {query.error === "storage" ? <p className="text-bad">Photo upload is off. Storage is not configured.</p> : null}
      <form action={saveRecipeAction} className="card grid gap-2 p-4">
        <h2 className="font-bold">Add or update recipe</h2>
        <input className="field" name="id" placeholder="id, e.g. egg-bhurji" defaultValue={editing?.id} required />
        <input className="field" name="nameEn" placeholder="Name" defaultValue={editing?.nameEn} required />
        <select className="field" name="diet" defaultValue={editing?.diet || "veg"}><option value="veg">Veg</option><option value="egg">Egg</option><option value="nonveg">Non-veg</option></select>
        <input className="field" name="minutes" type="number" placeholder="Minutes" defaultValue={editing?.minutes ?? 15} />
        <input className="field" name="costInr" type="number" placeholder="Cost ₹" defaultValue={editing?.costInr ?? 40} />
        <input className="field" name="calories" type="number" placeholder="Calories" defaultValue={editing?.calories} />
        <input className="field" name="protein" type="number" placeholder="Protein g" defaultValue={editing?.protein} />
        <input className="field" name="carbs" type="number" placeholder="Carbs g" defaultValue={editing?.carbs} />
        <input className="field" name="fat" type="number" placeholder="Fat g" defaultValue={editing?.fat} />
        <textarea className="field" name="ingredients" placeholder="Ingredients" rows={2} defaultValue={editing?.ingredients} />
        <textarea className="field" name="steps" placeholder="Steps" rows={2} defaultValue={editing?.steps} />
        {editing?.photoUrl ? <input type="hidden" name="photoUrl" value={editing.photoUrl} /> : null}
        {storageReady() ? <input className="field" name="photo" type="file" accept="image/*" /> : <p className="text-mute">Photo upload is off. Storage is not configured.</p>}
        <button className="btn btn-gold" type="submit">Save recipe</button>
      </form>
      <ul className="grid gap-2">
        {recipes.map((recipe) => (
          <li key={recipe.id} className="card flex items-center justify-between gap-2 p-3">
            <span>{recipe.nameEn} · {recipe.diet} · ₹{recipe.costInr}</span>
            <a className="text-gold" href={`/admin/nutrition?edit=${recipe.id}`}>Edit</a>
            <form action={deleteRecipeAction}>
              <input type="hidden" name="id" value={recipe.id} />
              <button className="btn btn-ghost min-h-10" type="submit">Delete</button>
            </form>
          </li>
        ))}
      </ul>
      <section>
        <h2 className="text-2xl font-bold">Member diet plans</h2>
        <form action={saveDietPlanAction} className="card mt-2 grid gap-2 p-4">
          <select className="field" name="userId" required>
            {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </select>
          <input className="field" name="title" placeholder="Plan title" required />
          <textarea className="field" name="meals" rows={3} placeholder="Breakfast: eggs&#10;Lunch: dal" required />
          <button className="btn btn-gold" type="submit">Save diet plan</button>
        </form>
        <ul className="mt-2 flex flex-col gap-2">
          {plans.map((plan) => (
            <li key={plan.id} className="card flex items-center justify-between gap-2 p-3 text-sm">
              <span>{plan.user.name} · {plan.title} · {plan.createdAt.toISOString().slice(0, 10)}</span>
              <form action={deleteDietPlanAction}>
                <input type="hidden" name="id" value={plan.id} />
                <button className="btn btn-ghost min-h-10" type="submit">Delete</button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

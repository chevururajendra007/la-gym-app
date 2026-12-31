import { RECIPES, type Recipe } from "./recipes";

export type MealSlot = { slot: string; recipeId: string; name: string; calories: number; protein: number; carbs: number; fat: number; costInr: number };

export function generateDietPlan(input: {
  foodPref: string;
  goal: string;
  budgetInr: number | null;
  calorieTarget: number | null;
  proteinTarget: number | null;
  trainingDay: boolean;
}) {
  const pref = input.foodPref || "NONVEG";
  const pool = RECIPES.filter((recipe) => {
    if (pref === "VEG") return recipe.diet === "veg";
    if (pref === "EGG") return recipe.diet !== "nonveg";
    return true;
  });
  const budget = input.budgetInr && input.budgetInr > 0 ? input.budgetInr : 180;
  const ranked = [...pool].sort((a, b) => {
    if (input.goal === "FAT_LOSS") return a.calories - b.calories;
    if (input.goal === "MUSCLE" || input.goal === "STRENGTH") return b.protein - a.protein;
    return a.costInr - b.costInr;
  });
  const slots = ["Breakfast", "Lunch", "Snack", "Dinner"];
  const meals: MealSlot[] = [];
  let spent = 0;
  for (let i = 0; i < slots.length; i += 1) {
    const recipe = pick(ranked, i, budget - spent) || ranked[0];
    if (!recipe) continue;
    spent += recipe.costInr;
    meals.push({
      slot: slots[i],
      recipeId: recipe.id,
      name: recipe.nameEn,
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
      costInr: recipe.costInr,
    });
  }
  if (input.trainingDay) {
    const snack = ranked.find((recipe) => recipe.protein >= 12 && recipe.costInr <= 40);
    if (snack) {
      meals.splice(2, 0, {
        slot: "Post-workout",
        recipeId: snack.id,
        name: snack.nameEn,
        calories: snack.calories,
        protein: snack.protein,
        carbs: snack.carbs,
        fat: snack.fat,
        costInr: snack.costInr,
      });
    }
  }
  const totals = meals.reduce(
    (sum, meal) => ({
      calories: sum.calories + meal.calories,
      protein: sum.protein + meal.protein,
      carbs: sum.carbs + meal.carbs,
      fat: sum.fat + meal.fat,
      costInr: sum.costInr + meal.costInr,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, costInr: 0 },
  );
  return {
    style: pref === "VEG" ? "Andhra-style vegetarian" : "Andhra-style, high protein",
    calorieTarget: input.calorieTarget,
    proteinTarget: input.proteinTarget,
    meals,
    totals,
  };
}

function pick(recipes: Recipe[], index: number, left: number) {
  const affordable = recipes.filter((recipe) => recipe.costInr <= Math.max(left, 20));
  return affordable[index % Math.max(affordable.length, 1)] || recipes[index % Math.max(recipes.length, 1)];
}

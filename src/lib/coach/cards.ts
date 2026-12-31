import { prisma } from "../db";
import { calorieTarget, proteinTarget } from "../nutrition";
import { memberPlan } from "../plans";
import type { CoachCard } from "./fallback";

export async function cardsFor(userId: string, text: string): Promise<CoachCard[]> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return [];
  const cards: CoachCard[] = [];
  if (/workout|exercise|sets|reps|today|వ్యాయామం|సెట్/i.test(text)) {
    const plan = await memberPlan(userId, user.level);
    const day = plan?.days[new Date().getDay() % Math.max(plan.days.length, 1)];
    if (day) {
      cards.push({
        kind: "plan",
        title: day.nameEn,
        lines: day.exercises.map((exercise) => `${exercise.nameEn}: ${exercise.sets} × ${exercise.reps}`),
      });
      cards.push({
        kind: "sets",
        title: "Sets and reps",
        lines: day.exercises.slice(0, 4).map((exercise) => `${exercise.nameEn} · rest ${exercise.restSec}s`),
      });
    }
  }
  if (/protein|meal|food|eat|diet|ప్రోటీన్|ఆహారం/i.test(text)) {
    const latest = await prisma.dietPlan.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } });
    const body = latest?.body as { meals?: { slot: string; name: string; protein: number }[] } | null;
    if (body?.meals?.length) {
      cards.push({ kind: "meal", title: "Meals", lines: body.meals.map((meal) => `${meal.slot}: ${meal.name} · ${meal.protein} g`) });
    }
    cards.push({
      kind: "macros",
      title: "Daily targets",
      lines: [
        `Calories: ${calorieTarget(user) ?? "add age, height and weight"}`,
        `Protein: ${proteinTarget(user.weightKg, user.goal) ?? "add weight"} g`,
      ],
    });
  }
  cards.push({
    kind: "safety",
    title: "Safety",
    lines: ["This is gym guidance, not a diagnosis. See a doctor for pain, injury, or medicine questions."],
  });
  return cards;
}

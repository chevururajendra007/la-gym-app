export function bmi(weightKg: number | null | undefined, heightCm: number | null | undefined) {
  if (!weightKg || !heightCm) return null;
  const meters = heightCm / 100;
  if (meters <= 0) return null;
  return Math.round((weightKg / (meters * meters)) * 10) / 10;
}

export function calorieTarget(input: {
  weightKg?: number | null;
  heightCm?: number | null;
  age?: number | null;
  gender?: string | null;
  goal?: string | null;
}) {
  if (!input.weightKg || !input.heightCm || !input.age) return null;
  const male = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + 5;
  const female = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age - 161;
  const base = input.gender === "FEMALE" ? female : input.gender === "MALE" ? male : (male + female) / 2;
  const maintain = Math.round(base * 1.4);
  if (input.goal === "FAT_LOSS") return maintain - 300;
  if (input.goal === "MUSCLE" || input.goal === "STRENGTH") return maintain + 250;
  return maintain;
}

export function proteinTarget(weightKg: number | null | undefined, goal?: string | null) {
  if (!weightKg) return null;
  const factor = goal === "MUSCLE" || goal === "STRENGTH" ? 1.6 : 1.4;
  return Math.round(weightKg * factor);
}

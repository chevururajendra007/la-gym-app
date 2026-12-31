import { redirect } from "next/navigation";
import { z } from "zod";

export const idSchema = z.string().min(1).max(80);

export function formText(formData: FormData, key: string, max = 400) {
  return z.string().max(max).parse(String(formData.get(key) || "").trim());
}

export function formId(formData: FormData, key = "id") {
  return idSchema.parse(String(formData.get(key) || ""));
}

export function parseForm<T>(formData: FormData, schema: z.ZodType<T>, fail: string): T {
  const raw: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") raw[key] = value;
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) redirect(fail);
  return parsed.data;
}

export const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().max(120).optional().default(""),
  password: z.string().min(6).max(120),
  goal: z.enum(["FAT_LOSS", "MUSCLE", "STRENGTH", "HEALTH"]).default("HEALTH"),
  planChoice: z.enum(["TRIAL", "FREE"]).default("TRIAL"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(80),
  age: z.string().optional().default(""),
  heightCm: z.string().optional().default(""),
  weightKg: z.string().optional().default(""),
  goal: z.enum(["FAT_LOSS", "MUSCLE", "STRENGTH", "HEALTH"]),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  injuries: z.string().max(400).optional().default(""),
  motto: z.string().max(160).optional().default(""),
  weeklyGoal: z.string().optional().default("3"),
  gender: z.string().optional().default(""),
  foodPref: z.string().optional().default(""),
  restrictions: z.string().max(300).optional().default(""),
  budgetInr: z.string().optional().default(""),
  aiShareProgress: z.string().optional(),
});

export const workoutLogSchema = z.object({
  sets: z.coerce.number().int().min(1).max(20),
  reps: z.coerce.number().int().min(1).max(100),
  weightKg: z.coerce.number().min(0).max(500).optional().default(0),
  nameEn: z.string().trim().min(1).max(80),
  nameTe: z.string().max(80).optional().default(""),
  equipmentId: z.string().max(80).optional().default(""),
});

export const appointmentSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  type: z.enum(["VISIT", "PT"]).default("VISIT"),
  note: z.string().max(400).optional().default(""),
});

export const recipeSchema = z.object({
  id: z.string().trim().min(2).max(60),
  nameEn: z.string().trim().min(2).max(80),
  diet: z.enum(["veg", "egg", "nonveg"]).default("veg"),
  minutes: z.coerce.number().int().min(1).max(240).default(15),
  costInr: z.coerce.number().int().min(0).max(5000).default(40),
  calories: z.coerce.number().int().min(0).max(5000).default(0),
  protein: z.coerce.number().int().min(0).max(300).default(0),
  carbs: z.coerce.number().int().min(0).max(500).default(0),
  fat: z.coerce.number().int().min(0).max(300).default(0),
  ingredients: z.string().max(800).optional().default(""),
  steps: z.string().max(1200).optional().default(""),
  photoUrl: z.string().max(400).optional().default(""),
  active: z.string().optional(),
});

export const dietPlanSchema = z.object({
  userId: idSchema,
  title: z.string().trim().min(2).max(80),
  meals: z.string().trim().min(3).max(1200),
});

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { EQUIPMENT, VIDEOS, buildPersonal, buildTemplate, type VideoKey } from "../src/lib/catalog";
import { profileFor } from "../src/lib/equipment-profiles";
import { EXERCISES } from "../src/lib/exercises";
import { saveBuiltPlan } from "../src/lib/plans";
import { RECIPES } from "../src/lib/recipes";

const prisma = new PrismaClient();

const DEMO_EMAILS = [
  "admin@lagym.in",
  "ravi@lagym.in",
  "kiran@lagym.in",
  "lakshmi@lagym.in",
  "suresh@lagym.in",
  "anil@lagym.in",
  "kavitha@lagym.in",
  "venkat@lagym.in",
  "swathi@lagym.in",
  "divya@lagym.in",
  "naveen@lagym.in",
  "super@lagym.in",
  "trainer@lagym.in",
];

function days(n: number) {
  return new Date(Date.now() + n * 86400000);
}

async function ensureDemoMember(input: {
  gymId: string;
  passwordHash: string;
  name: string;
  phone: string;
  email: string;
  goal: string;
  level: string;
  age: number;
  heightCm: number;
  weightKg: number;
  motto: string;
  injuries?: string;
  weeklyGoal?: number;
  status: string;
  tier: string;
  planId?: string | null;
  start?: number;
  end?: number;
  trial?: number;
}) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    if (!existing.isDemo) return existing;
    await prisma.user.update({ where: { id: existing.id }, data: { isDemo: true, gymId: input.gymId } });
    return existing;
  }
  return prisma.user.create({
    data: {
      gymId: input.gymId,
      isDemo: true,
      membershipCode: `LG-${input.phone.slice(-4)}`,
      gender: /Devi|Lakshmi|Kavitha|Swathi|Divya/.test(input.name) ? "FEMALE" : "MALE",
      foodPref: "NONVEG",
      name: input.name,
      phone: input.phone,
      email: input.email,
      passwordHash: input.passwordHash,
      goal: input.goal,
      level: input.level,
      age: input.age,
      heightCm: input.heightCm,
      weightKg: input.weightKg,
      motto: input.motto,
      injuries: input.injuries || "",
      weeklyGoal: input.weeklyGoal || 3,
      membership: {
        create: {
          status: input.status,
          tier: input.tier,
          planId: input.planId ?? null,
          startDate: input.start !== undefined ? days(input.start) : null,
          endDate: input.end !== undefined ? days(input.end) : null,
          trialEndsAt: input.trial !== undefined ? days(input.trial) : null,
        },
      },
    },
  });
}

async function main() {
  const gym = await prisma.gym.upsert({
    where: { slug: "la-gym" },
    update: {},
    create: {
      slug: "la-gym",
      name: "La Gym",
      ownerName: "Prasanna Kumar",
      phone: "8374833118",
      upiId: "8374833118@ybl",
      trialDays: 10,
      kitchenOn: true,
    },
  });

  const settings = [
    ["upiId", "8374833118@ybl"],
    ["hoursEn", "5:30 AM – 10:00 PM, all days"],
    ["hoursTe", "ప్రతి రోజు ఉదయం 5:30 – రాత్రి 10:00"],
    ["whatsapp", "8374833118"],
  ] as const;
  for (const [key, value] of settings) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }

  for (const item of EQUIPMENT) {
    const video = VIDEOS[item.video as VideoKey];
    await prisma.equipment.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        slug: item.slug,
        nameEn: item.nameEn,
        nameTe: item.nameTe,
        musclesEn: item.musclesEn,
        musclesTe: item.musclesTe,
        cuesEn: item.cuesEn,
        cuesTe: item.cuesTe,
        ...profileFor(item.slug),
        photo: item.photo,
        videoUrl: video.url,
        videoTitle: video.title,
        videoChannel: video.channel,
        category: item.category,
        sort: item.sort,
      },
    });
  }

  const planSeeds = [
    ["1m", "1 month", "1 నెల", 1, 1000, 1],
    ["3m", "3 months", "3 నెలలు", 3, 2500, 2],
    ["6m", "6 months", "6 నెలలు", 6, 5000, 3],
    ["1y", "1 year", "1 సంవత్సరం", 12, 10000, 4],
  ] as const;
  for (const [slug, nameEn, nameTe, months, priceInr, sort] of planSeeds) {
    await prisma.plan.upsert({
      where: { slug },
      update: {},
      create: { slug, nameEn, nameTe, months, priceInr, sort, tier: "MONTHLY" },
    });
  }
  const plans = await prisma.plan.findMany();
  const planBy = Object.fromEntries(plans.map((plan) => [plan.slug, plan]));

  await prisma.user.updateMany({ where: { gymId: null }, data: { gymId: gym.id } });
  await prisma.user.updateMany({ where: { email: { in: DEMO_EMAILS } }, data: { isDemo: true } });
  await prisma.user.updateMany({ where: { role: "ADMIN" }, data: { role: "GYM_ADMIN" } });

  const users = await prisma.user.findMany({ where: { membershipCode: null } });
  for (const user of users) {
    await prisma.user.update({
      where: { id: user.id },
      data: { membershipCode: `LG-${user.phone}` },
    });
  }

  const adminHash = await bcrypt.hash("lagym-admin", 10);
  const superHash = await bcrypt.hash("lagym-super", 10);
  const trainerHash = await bcrypt.hash("lagym-trainer", 10);
  const memberHash = await bcrypt.hash("lagym-member", 10);

  async function ensureStaff(email: string, data: { name: string; phone: string; passwordHash: string; role: string; membershipCode: string; gender?: string }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      await prisma.user.update({ where: { id: existing.id }, data: { isDemo: true, role: data.role, gymId: gym.id } });
      return;
    }
    await prisma.user.create({
      data: {
        gymId: gym.id,
        email,
        isDemo: true,
        name: data.name,
        phone: data.phone,
        passwordHash: data.passwordHash,
        role: data.role,
        membershipCode: data.membershipCode,
        gender: data.gender,
      },
    });
  }

  await ensureStaff("admin@lagym.in", {
    name: "Prasanna Kumar",
    phone: "8374833118",
    passwordHash: adminHash,
    role: "GYM_ADMIN",
    membershipCode: "LG-ADMIN",
  });
  await ensureStaff("super@lagym.in", {
    name: "SMARTFIT Super Admin",
    phone: "9000001000",
    passwordHash: superHash,
    role: "SUPER_ADMIN",
    membershipCode: "LG-SUPER",
  });
  await ensureStaff("trainer@lagym.in", {
    name: "Anita Trainer",
    phone: "9000001001",
    passwordHash: trainerHash,
    role: "TRAINER",
    membershipCode: "LG-TRAINER",
    gender: "FEMALE",
  });

  const ravi = await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Ravi Kumar", phone: "9000001101", email: "ravi@lagym.in",
    goal: "MUSCLE", level: "INTERMEDIATE", age: 28, heightCm: 172, weightKg: 74, motto: "Slow and strong.", weeklyGoal: 4,
    status: "ACTIVE", tier: "MONTHLY", planId: planBy["3m"]?.id, start: -40, end: 50,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Kiran Reddy", phone: "9000001102", email: "kiran@lagym.in",
    goal: "FAT_LOSS", level: "BEGINNER", age: 34, heightCm: 168, weightKg: 82, motto: "Start again.",
    status: "TRIAL", tier: "TRIAL", trial: -1,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Lakshmi Devi", phone: "9000001103", email: "lakshmi@lagym.in",
    goal: "HEALTH", level: "BEGINNER", age: 41, heightCm: 158, weightKg: 64, motto: "Walk, then lift.",
    status: "ACTIVE", tier: "MONTHLY", planId: planBy["1m"]?.id, start: -18, end: 12,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Suresh Reddy", phone: "9000001104", email: "suresh@lagym.in",
    goal: "STRENGTH", level: "ADVANCED", age: 36, heightCm: 178, weightKg: 86, motto: "One more plate.", injuries: "Old shoulder niggle",
    status: "ACTIVE", tier: "MONTHLY", planId: planBy["6m"]?.id, start: -175, end: 5,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Anil Naidu", phone: "9000001105", email: "anil@lagym.in",
    goal: "MUSCLE", level: "INTERMEDIATE", age: 24, heightCm: 175, weightKg: 70, motto: "Show up.",
    status: "ACTIVE", tier: "MONTHLY", planId: planBy["1y"]?.id, start: -60, end: 300,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Kavitha Rao", phone: "9000001106", email: "kavitha@lagym.in",
    goal: "FAT_LOSS", level: "BEGINNER", age: 29, heightCm: 160, weightKg: 71, motto: "Ten days first.",
    status: "TRIAL", tier: "TRIAL", trial: 7,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Venkat Goud", phone: "9000001107", email: "venkat@lagym.in",
    goal: "STRENGTH", level: "INTERMEDIATE", age: 45, heightCm: 170, weightKg: 88, motto: "Back after a gap.",
    status: "ACTIVE", tier: "MONTHLY", planId: planBy["1m"]?.id, start: -42, end: -12,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Swathi Priya", phone: "9000001108", email: "swathi@lagym.in",
    goal: "HEALTH", level: "BEGINNER", age: 22, heightCm: 162, weightKg: 58, motto: "Learning the machines.",
    status: "TRIAL", tier: "TRIAL", trial: 4,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Divya Sri", phone: "9000001109", email: "divya@lagym.in",
    goal: "MUSCLE", level: "INTERMEDIATE", age: 31, heightCm: 165, weightKg: 60, motto: "Paused for travel.",
    status: "FROZEN", tier: "MONTHLY", planId: planBy["3m"]?.id, start: -20, end: 40,
  });
  await ensureDemoMember({
    gymId: gym.id, passwordHash: memberHash, name: "Naveen Babu", phone: "9000001110", email: "naveen@lagym.in",
    goal: "HEALTH", level: "BEGINNER", age: 39, heightCm: 174, weightKg: 79, motto: "Evening slot.",
    status: "ACTIVE", tier: "MONTHLY", planId: planBy["1m"]?.id, start: -10, end: 20,
  });

  const machines = await prisma.equipment.findMany();
  for (const machine of machines) {
    if (machine.purposeEn) continue;
    await prisma.equipment.update({ where: { id: machine.id }, data: profileFor(machine.slug) });
  }

  for (const exercise of EXERCISES) {
    await prisma.exercise.upsert({
      where: { slug: exercise.slug },
      update: {},
      create: exercise,
    });
    if (exercise.demoUrl) {
      await prisma.exercise.updateMany({
        where: { slug: exercise.slug, demoUrl: "" },
        data: {
          demoUrl: exercise.demoUrl,
          demoSource: exercise.demoSource,
          demoLicense: exercise.demoLicense,
          demoStatus: "licensed",
        },
      });
    }
  }

  await prisma.membership.updateMany({
    where: { status: "ACTIVE", tier: "TRIAL" },
    data: { tier: "MONTHLY" },
  });

  for (const recipe of RECIPES) {
    await prisma.recipe.upsert({
      where: { id: recipe.id },
      update: {},
      create: {
        id: recipe.id,
        nameEn: recipe.nameEn,
        diet: recipe.diet,
        minutes: recipe.minutes,
        costInr: recipe.costInr,
        calories: recipe.calories,
        protein: recipe.protein,
        carbs: recipe.carbs,
        fat: recipe.fat,
        ingredients: recipe.ingredients.join(", "),
        steps: recipe.steps.join(". "),
      },
    });
  }

  const templates = await prisma.workoutPlan.count({ where: { isTemplate: true } });
  if (templates === 0) {
    for (const level of ["BEGINNER", "INTERMEDIATE", "ADVANCED"]) {
      await saveBuiltPlan(null, buildTemplate(level), true);
    }
  }
  const raviPlans = await prisma.workoutPlan.count({ where: { userId: ravi.id, isTemplate: false } });
  if (raviPlans === 0) {
    await saveBuiltPlan(ravi.id, buildPersonal({
      goal: ravi.goal, level: ravi.level, injuries: ravi.injuries, heightCm: ravi.heightCm, weightKg: ravi.weightKg, name: ravi.name,
    }), false);
  }

  console.log("Database tenant is ready. Existing members were kept.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { profileFor } from "../src/lib/equipment-profiles";
import { EXERCISES } from "../src/lib/exercises";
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

  const superHash = await bcrypt.hash("lagym-super", 10);
  const trainerHash = await bcrypt.hash("lagym-trainer", 10);
  await prisma.user.upsert({
    where: { email: "super@lagym.in" },
    update: { isDemo: true, role: "SUPER_ADMIN", gymId: gym.id },
    create: {
      gymId: gym.id,
      name: "SMARTFIT Super Admin",
      phone: "9000001000",
      email: "super@lagym.in",
      passwordHash: superHash,
      role: "SUPER_ADMIN",
      isDemo: true,
      membershipCode: "LG-SUPER",
    },
  });
  await prisma.user.upsert({
    where: { email: "trainer@lagym.in" },
    update: { isDemo: true, role: "TRAINER", gymId: gym.id },
    create: {
      gymId: gym.id,
      name: "Anita Trainer",
      phone: "9000001001",
      email: "trainer@lagym.in",
      passwordHash: trainerHash,
      role: "TRAINER",
      isDemo: true,
      membershipCode: "LG-TRAINER",
      gender: "FEMALE",
    },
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

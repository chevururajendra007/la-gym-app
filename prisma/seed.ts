import "./load-env";
import bcrypt from "bcryptjs";
import { EQUIPMENT, VIDEOS, buildPersonal, buildTemplate, type VideoKey } from "../src/lib/catalog";
import { profileFor } from "../src/lib/equipment-profiles";
import { EXERCISES } from "../src/lib/exercises";
import { RECIPES } from "../src/lib/recipes";
import { prisma } from "../src/lib/db";
import { saveBuiltPlan } from "../src/lib/plans";

function days(n: number) {
  return new Date(Date.now() + n * 86400000);
}

async function main() {
  await prisma.aiUsage.deleteMany();
  await prisma.dietPlan.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.proteinLog.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.menuPrice.deleteMany();
  await prisma.aiMemory.deleteMany();
  await prisma.waterLog.deleteMany();
  await prisma.reminderLog.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.exercise.deleteMany();
  await prisma.workoutLog.deleteMany();
  await prisma.workoutExercise.deleteMany();
  await prisma.workoutDay.deleteMany();
  await prisma.workoutPlan.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.checkIn.deleteMany();
  await prisma.weightLog.deleteMany();
  await prisma.kitchenOrder.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.user.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.gym.deleteMany();

  const gym = await prisma.gym.create({
    data: {
      slug: "la-gym",
      name: "La Gym",
      ownerName: "Prasanna Kumar",
      phone: "8374833118",
      upiId: "8374833118@ybl",
      trialDays: 10,
      kitchenOn: true,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "upiId", value: "8374833118@ybl" },
      { key: "hoursEn", value: "5:30 AM – 10:00 PM, all days" },
      { key: "hoursTe", value: "ప్రతి రోజు ఉదయం 5:30 – రాత్రి 10:00" },
      { key: "whatsapp", value: "8374833118" },
    ],
  });

  await prisma.equipment.createMany({
    data: EQUIPMENT.map((item) => {
      const video = VIDEOS[item.video as VideoKey];
      return {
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
      };
    }),
  });

  await prisma.exercise.createMany({ data: EXERCISES });
  await prisma.recipe.createMany({
    data: RECIPES.map((recipe) => ({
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
    })),
  });

  const prices = await Promise.all(
    [
      ["1m", "1 month", "1 నెల", 1, 1000, 1],
      ["3m", "3 months", "3 నెలలు", 3, 2500, 2],
      ["6m", "6 months", "6 నెలలు", 6, 5000, 3],
      ["1y", "1 year", "1 సంవత్సరం", 12, 10000, 4],
    ].map(([slug, nameEn, nameTe, months, priceInr, sort]) =>
      prisma.plan.create({
        data: { slug: String(slug), nameEn: String(nameEn), nameTe: String(nameTe), months: Number(months), priceInr: Number(priceInr), sort: Number(sort) },
      }),
    ),
  );
  const planBy = Object.fromEntries(prices.map((plan) => [plan.slug, plan]));

  const passwordMember = await bcrypt.hash("lagym-member", 10);
  const passwordAdmin = await bcrypt.hash("lagym-admin", 10);

  const admin = await prisma.user.create({
    data: {
      gymId: gym.id,
      name: "Prasanna Kumar",
      phone: "8374833118",
      email: "admin@lagym.in",
      passwordHash: passwordAdmin,
      role: "GYM_ADMIN",
      isDemo: true,
      membershipCode: "LG-ADMIN",
      motto: "Open the door. Train well.",
    },
  });

  await prisma.user.create({
    data: {
      gymId: gym.id,
      name: "SMARTFIT Super Admin",
      phone: "9000001000",
      email: "super@lagym.in",
      passwordHash: await bcrypt.hash("lagym-super", 10),
      role: "SUPER_ADMIN",
      isDemo: true,
      membershipCode: "LG-SUPER",
    },
  });

  await prisma.user.create({
    data: {
      gymId: gym.id,
      name: "Anita Trainer",
      phone: "9000001001",
      email: "trainer@lagym.in",
      passwordHash: await bcrypt.hash("lagym-trainer", 10),
      role: "TRAINER",
      isDemo: true,
      membershipCode: "LG-TRAINER",
      gender: "FEMALE",
    },
  });

  async function member(input: {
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
    plan?: string;
    start?: number;
    end?: number;
    trial?: number;
  }) {
    return prisma.user.create({
      data: {
        gymId: gym.id,
        isDemo: true,
        membershipCode: `LG-${input.phone.slice(-4)}`,
        gender: input.name.endsWith("Devi") || input.name.startsWith("Lakshmi") || input.name.startsWith("Kavitha") || input.name.startsWith("Swathi") || input.name.startsWith("Divya") ? "FEMALE" : "MALE",
        foodPref: "NONVEG",
        name: input.name,
        phone: input.phone,
        email: input.email,
        passwordHash: passwordMember,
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
            planId: input.plan ? planBy[input.plan].id : null,
            startDate: input.start !== undefined ? days(input.start) : null,
            endDate: input.end !== undefined ? days(input.end) : null,
            trialEndsAt: input.trial !== undefined ? days(input.trial) : null,
          },
        },
      },
    });
  }

  const ravi = await member({
    name: "Ravi Kumar", phone: "9000001101", email: "ravi@lagym.in", goal: "MUSCLE", level: "INTERMEDIATE",
    age: 28, heightCm: 172, weightKg: 74, motto: "Slow and strong.", weeklyGoal: 4,
    status: "ACTIVE", plan: "3m", start: -40, end: 50,
  });
  const kiran = await member({
    name: "Kiran Reddy", phone: "9000001102", email: "kiran@lagym.in", goal: "FAT_LOSS", level: "BEGINNER",
    age: 34, heightCm: 168, weightKg: 82, motto: "Start again.", status: "TRIAL", trial: -1,
  });
  const lakshmi = await member({
    name: "Lakshmi Devi", phone: "9000001103", email: "lakshmi@lagym.in", goal: "HEALTH", level: "BEGINNER",
    age: 41, heightCm: 158, weightKg: 64, motto: "Walk, then lift.", status: "ACTIVE", plan: "1m", start: -18, end: 12,
  });
  const suresh = await member({
    name: "Suresh Reddy", phone: "9000001104", email: "suresh@lagym.in", goal: "STRENGTH", level: "ADVANCED",
    age: 36, heightCm: 178, weightKg: 86, motto: "One more plate.", injuries: "Old shoulder niggle",
    status: "ACTIVE", plan: "6m", start: -175, end: 5,
  });
  const anil = await member({
    name: "Anil Naidu", phone: "9000001105", email: "anil@lagym.in", goal: "MUSCLE", level: "INTERMEDIATE",
    age: 24, heightCm: 175, weightKg: 70, motto: "Show up.", status: "ACTIVE", plan: "1y", start: -60, end: 300,
  });
  const kavitha = await member({
    name: "Kavitha Rao", phone: "9000001106", email: "kavitha@lagym.in", goal: "FAT_LOSS", level: "BEGINNER",
    age: 29, heightCm: 160, weightKg: 71, motto: "Ten days first.", status: "TRIAL", trial: 7,
  });
  const venkat = await member({
    name: "Venkat Goud", phone: "9000001107", email: "venkat@lagym.in", goal: "STRENGTH", level: "INTERMEDIATE",
    age: 45, heightCm: 170, weightKg: 88, motto: "Back after a gap.", status: "ACTIVE", plan: "1m", start: -42, end: -12,
  });
  const swathi = await member({
    name: "Swathi Priya", phone: "9000001108", email: "swathi@lagym.in", goal: "HEALTH", level: "BEGINNER",
    age: 22, heightCm: 162, weightKg: 58, motto: "Learning the machines.", status: "TRIAL", trial: 4,
  });
  await member({
    name: "Divya Sri", phone: "9000001109", email: "divya@lagym.in", goal: "MUSCLE", level: "INTERMEDIATE",
    age: 31, heightCm: 165, weightKg: 60, motto: "Paused for travel.", status: "FROZEN", plan: "3m", start: -20, end: 40,
  });
  const naveen = await member({
    name: "Naveen Babu", phone: "9000001110", email: "naveen@lagym.in", goal: "HEALTH", level: "BEGINNER",
    age: 39, heightCm: 174, weightKg: 79, motto: "Evening slot.", status: "ACTIVE", plan: "1m", start: -10, end: 20,
  });

  for (const level of ["BEGINNER", "INTERMEDIATE", "ADVANCED"]) {
    await saveBuiltPlan(null, buildTemplate(level), true);
  }
  await saveBuiltPlan(ravi.id, buildPersonal({
    goal: ravi.goal, level: ravi.level, injuries: ravi.injuries, heightCm: ravi.heightCm, weightKg: ravi.weightKg, name: ravi.name,
  }), false);

  const rack = await prisma.equipment.findUnique({ where: { slug: "squat-rack" } });
  const lat = await prisma.equipment.findUnique({ where: { slug: "lat-pulldown-row" } });
  await prisma.weightLog.createMany({
    data: [
      { userId: ravi.id, weightKg: 78, loggedAt: days(-50) },
      { userId: ravi.id, weightKg: 76.4, loggedAt: days(-24) },
      { userId: ravi.id, weightKg: 74, loggedAt: days(-2) },
    ],
  });
  await prisma.workoutLog.createMany({
    data: [
      { userId: ravi.id, equipmentId: rack?.id, nameEn: "Bench press", nameTe: "బెంచ్ ప్రెస్", sets: 4, reps: 8, weightKg: 40, performedAt: days(-18) },
      { userId: ravi.id, equipmentId: rack?.id, nameEn: "Bench press", nameTe: "బెంచ్ ప్రెస్", sets: 4, reps: 8, weightKg: 42.5, performedAt: days(-11) },
      { userId: ravi.id, equipmentId: rack?.id, nameEn: "Bench press", nameTe: "బెంచ్ ప్రెస్", sets: 4, reps: 6, weightKg: 45, performedAt: days(-4) },
      { userId: ravi.id, equipmentId: rack?.id, nameEn: "Squat", nameTe: "స్క్వాట్", sets: 4, reps: 6, weightKg: 50, performedAt: days(-16) },
      { userId: ravi.id, equipmentId: rack?.id, nameEn: "Squat", nameTe: "స్క్వాట్", sets: 4, reps: 6, weightKg: 60, performedAt: days(-3) },
      { userId: ravi.id, equipmentId: lat?.id, nameEn: "Lat pulldown", nameTe: "ల్యాట్ పుల్‌డౌన్", sets: 3, reps: 10, weightKg: 30, performedAt: days(-2) },
      { userId: lakshmi.id, nameEn: "Easy walk", nameTe: "సులభ నడక", sets: 1, reps: 15, weightKg: 0, performedAt: days(-1) },
    ],
  });

  const people = [ravi, lakshmi, suresh, anil, kavitha, naveen];
  await prisma.checkIn.createMany({
    data: [0, 1, 2, 3, 4, 5, 6].flatMap((ago, index) =>
      people.slice(0, 2 + (index % 4)).map((person) => ({ userId: person.id, at: days(-ago) })),
    ),
  });

  await prisma.appointment.createMany({
    data: [
      { userId: ravi.id, type: "PT", whenAt: days(1), note: "Chest and back check", status: "ACCEPTED" },
      { userId: swathi.id, type: "VISIT", whenAt: days(2), note: "First look at the machines", status: "PENDING" },
      { userId: kavitha.id, type: "VISIT", whenAt: days(3), note: "Evening", status: "PENDING" },
      { userId: venkat.id, type: "PT", whenAt: days(-8), note: "Could not come", status: "DECLINED" },
    ],
  });

  await prisma.payment.createMany({
    data: [
      { userId: ravi.id, planId: planBy["3m"].id, amountInr: 2500, method: "PHONEPE", status: "CONFIRMED", confirmedAt: days(-40), createdAt: days(-40) },
      { userId: lakshmi.id, planId: planBy["1m"].id, amountInr: 1000, method: "CASH", status: "CONFIRMED", confirmedAt: days(-18), createdAt: days(-18) },
      { userId: suresh.id, planId: planBy["6m"].id, amountInr: 5000, method: "UPI", status: "CONFIRMED", confirmedAt: days(-175), createdAt: days(-175) },
      { userId: anil.id, planId: planBy["1y"].id, amountInr: 10000, method: "PHONEPE", status: "CONFIRMED", confirmedAt: days(-60), createdAt: days(-60) },
      { userId: naveen.id, planId: planBy["1m"].id, amountInr: 1000, method: "CASH", status: "CONFIRMED", note: "Walk-in", confirmedAt: days(-10), createdAt: days(-10) },
      { userId: swathi.id, planId: planBy["3m"].id, amountInr: 2500, method: "PHONEPE", status: "PENDING", note: "Member says they paid", createdAt: days(-1) },
    ],
  });

  await prisma.kitchenOrder.create({
    data: {
      userId: ravi.id,
      name: ravi.name,
      phone: ravi.phone,
      address: "",
      fulfillment: "TAKEAWAY",
      forDate: days(1),
      items: [{ id: "chicken-bowl", nameEn: "Chicken millet bowl", nameTe: "చికెన్ మిల్లెట్ బౌల్", qty: 1, unitInr: 99 }],
      subtotalInr: 99,
      discountInr: 10,
      totalInr: 89,
      wantSample: true,
      firstOrder: true,
      prebook: true,
      note: "After training",
      status: "NEW",
    },
  });

  await prisma.notification.createMany({
    data: [
      { type: "PAYMENT", titleEn: "Payment to confirm", titleTe: "నిర్ధారించాల్సిన చెల్లింపు", bodyEn: "Swathi Priya · 3 months · ₹2500", bodyTe: "Swathi Priya · 3 నెలలు · ₹2500", href: "/admin/fees", read: false },
      { type: "APPOINTMENT", titleEn: "New appointment request", titleTe: "కొత్త అపాయింట్‌మెంట్", bodyEn: "Swathi Priya · visit", bodyTe: "Swathi Priya · విజిట్", href: "/admin/appointments", read: false },
      { type: "KITCHEN", titleEn: "Sharvai order", titleTe: "షార్వాయ్ ఆర్డర్", bodyEn: "Ravi Kumar · ₹89", bodyTe: "Ravi Kumar · ₹89", href: "/admin/kitchen", read: false },
    ],
  });

  console.log(`Seeded La Gym. Admin ${admin.email}. Member ravi@lagym.in. Trial-over ${kiran.email}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

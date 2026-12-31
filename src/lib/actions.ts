"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, clearSession, currentUser, hashPassword, requireAdmin, requireUser, setSessionCookie, signSession } from "./auth";
import { buildPersonal } from "./catalog";
import { claimPayment, extendMembership, notify } from "./coach/tools";
import { prisma } from "./db";
import { addMonths, kolkataParts, normalizePhone, waLink, zonedDate } from "./gym";
import { homeForRole } from "./roles";
import { audit } from "./audit";
import { rateLimit } from "./rate-limit";
import { storageReady, storeUpload } from "./storage";
import { requireSuperAdmin, requireTrainer } from "./auth";
import { generateDietPlan } from "./diet";
import { calorieTarget, proteinTarget } from "./nutrition";
import { canUseDiet, tierOf } from "./tiers";
import { memberPlan } from "./plans";
import { KITCHEN, orderMessage, quoteLines } from "./kitchen";
import { pricedMenu } from "./menu";
import { appointmentSchema, dietPlanSchema, formId, formText, parseForm, profileSchema, recipeSchema, signupSchema, workoutLogSchema } from "./validate";
import { z } from "zod";
import { saveBuiltPlan } from "./plans";
import { getSettings } from "./settings";

function safeNext(value: FormDataEntryValue | null, fallback: string) {
  const next = String(value || "");
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export async function loginAction(formData: FormData) {
  const ident = formText(formData, "ident", 120);
  const password = formText(formData, "password", 120);
  if (!rateLimit(`login:${ident.toLowerCase()}`, 8, 10 * 60 * 1000)) redirect("/login?error=rate");
  const phone = normalizePhone(ident);
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: ident.toLowerCase() }, ...(phone ? [{ phone }] : [])],
    },
  });
  if (!user || !user.active || !(await checkPassword(password, user.passwordHash))) {
    redirect("/login?error=1");
  }
  await setSessionCookie(await signSession({ uid: user.id, role: user.role, name: user.name }));
  redirect(safeNext(formData.get("next"), homeForRole(user.role)));
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}

export async function signupAction(formData: FormData) {
  const input = parseForm(formData, signupSchema, "/signup?error=1");
  const name = input.name;
  const phone = normalizePhone(input.phone);
  const emailRaw = (input.email || "").toLowerCase();
  const password = input.password;
  const goal = input.goal ?? "HEALTH";
  const planChoice = input.planChoice ?? "TRIAL";
  if (!phone) redirect("/signup?error=1");
  const exists = await prisma.user.findFirst({
    where: { OR: [{ phone }, ...(emailRaw ? [{ email: emailRaw }] : [])] },
  });
  if (exists) redirect("/signup?error=exists");
  const gym = await prisma.gym.findUnique({ where: { slug: "la-gym" } });
  const trialDays = gym?.trialDays && gym.trialDays > 0 ? gym.trialDays : 10;
  const user = await prisma.user.create({
    data: {
      gymId: gym?.id,
      name,
      phone,
      email: emailRaw || null,
      passwordHash: await hashPassword(password),
      role: "MEMBER",
      membershipCode: `LG-${phone}`,
      goal: ["FAT_LOSS", "MUSCLE", "STRENGTH", "HEALTH"].includes(goal) ? goal : "HEALTH",
      membership: {
        create: planChoice === "FREE"
          ? { status: "FREE", tier: "FREE" }
          : {
              status: "TRIAL",
              tier: "TRIAL",
              trialEndsAt: new Date(Date.now() + trialDays * 86400000),
            },
      },
    },
  });
  await setSessionCookie(await signSession({ uid: user.id, role: user.role, name: user.name }));
  redirect("/app");
}

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const input = parseForm(formData, profileSchema, "/app/profile?error=1");
  const weight = Number(input.weightKg);
  const height = Number(input.heightCm);
  const age = Number(input.age);
  const weeklyGoal = Number(input.weeklyGoal);
  const data = {
    name: input.name || user.name,
    age: Number.isFinite(age) && age > 0 ? Math.round(age) : null,
    heightCm: Number.isFinite(height) && height > 0 ? Math.round(height) : null,
    weightKg: Number.isFinite(weight) && weight > 0 ? weight : null,
    goal: input.goal,
    level: input.level,
    injuries: (input.injuries ?? "").slice(0, 400),
    motto: (input.motto ?? "").slice(0, 160),
    weeklyGoal: [2, 3, 4, 5].includes(weeklyGoal) ? weeklyGoal : 3,
    gender: ["MALE", "FEMALE", "OTHER"].includes(input.gender ?? "") ? input.gender! : user.gender,
    foodPref: ["VEG", "EGG", "NONVEG"].includes(input.foodPref ?? "") ? input.foodPref! : user.foodPref,
    restrictions: (input.restrictions ?? "").slice(0, 300),
    budgetInr: Number(input.budgetInr) > 0 ? Math.round(Number(input.budgetInr)) : null,
    aiShareProgress: input.aiShareProgress === "on",
  };
  await prisma.user.update({ where: { id: user.id }, data });
  if (data.weightKg && data.weightKg !== user.weightKg) {
    await prisma.weightLog.create({ data: { userId: user.id, weightKg: data.weightKg } });
  }
  revalidatePath("/app/profile");
  redirect("/app/profile?saved=1");
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireUser();
  const parsed = z.object({ current: z.string().min(1).max(120), nextPassword: z.string().min(6).max(120) }).safeParse({
    current: String(formData.get("current") || ""),
    nextPassword: String(formData.get("nextPassword") || ""),
  });
  if (!parsed.success) redirect("/app/profile?error=password");
  const next = parsed.data.nextPassword;
  const current = parsed.data.current;
  if (!(await checkPassword(current, user.passwordHash))) {
    redirect("/app/profile?error=password");
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  redirect("/app/profile?saved=1");
}

export async function generatePlanAction() {
  const user = await requireUser();
  const built = buildPersonal({
    goal: user.goal,
    level: user.level,
    injuries: user.injuries,
    heightCm: user.heightCm,
    weightKg: user.weightKg,
    name: user.name,
  });
  const saved = await saveBuiltPlan(user.id, built, false);
  redirect(`/app/workouts/${saved.id}`);
}

export async function logWorkoutAction(formData: FormData) {
  const user = await requireUser();
  const input = parseForm(formData, workoutLogSchema, "/app/track?error=1");
  const { sets, reps, weightKg, nameEn, nameTe, equipmentId } = input;
  await prisma.workoutLog.create({
    data: {
      userId: user.id,
      equipmentId: equipmentId || null,
      nameEn,
      nameTe,
      sets: Math.round(sets),
      reps: Math.round(reps),
      weightKg: Number.isFinite(weightKg) ? weightKg : 0,
      source: "app",
    },
  });
  revalidatePath("/app/progress");
  redirect("/app/track?saved=1");
}

export async function checkInAction() {
  const user = await requireUser();
  const start = zonedDate(kolkataParts().date, "00:00");
  const already = await prisma.checkIn.findFirst({ where: { userId: user.id, at: { gte: start } } });
  if (!already) await prisma.checkIn.create({ data: { userId: user.id } });
  revalidatePath("/app");
  redirect("/app?in=1");
}

export async function requestAppointmentAction(formData: FormData) {
  const user = await requireUser();
  const input = parseForm(formData, appointmentSchema, "/app/appointments?error=1");
  const date = input.date;
  const time = input.time;
  const type = input.type ?? "VISIT";
  const note = input.note ?? "";
  if (type === "PT") {
    const { canBookTrainer, tierOf } = await import("./tiers");
    if (!canBookTrainer(tierOf(user.membership, user.role))) redirect("/app/appointments?error=premium");
  }
  const whenAt = zonedDate(date, time);
  await prisma.appointment.create({
    data: { userId: user.id, type, whenAt, note, status: "PENDING" },
  });
  await notify({
    type: "APPOINTMENT",
    titleEn: "New appointment request",
    titleTe: "కొత్త అపాయింట్‌మెంట్",
    bodyEn: `${user.name} · ${type} · ${date} ${time}`,
    bodyTe: `${user.name} · ${type === "PT" ? "పీటీ" : "విజిట్"} · ${date} ${time}`,
    href: "/admin/appointments",
  });
  const settings = await getSettings();
  const text = `La Gym\n${user.name} ${user.phone}\n${type} ${date} ${time}\n${note}`;
  redirect(`/app/appointments?sent=1&wa=${encodeURIComponent(waLink(`91${settings.whatsapp}`, text))}`);
}

export async function claimPaidAction(formData: FormData) {
  const user = await requireUser();
  const planId = formId(formData, "planId");
  const result = await claimPayment(user.id, planId);
  if (!result.ok) redirect("/plans?error=1");
  redirect("/app/pay?pending=1");
}

export async function placeOrderAction(formData: FormData) {
  const order = z.object({
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().min(10).max(20),
    address: z.string().max(300).optional().default(""),
    fulfillment: z.enum(["DELIVERY", "TAKEAWAY"]).default("TAKEAWAY"),
    forDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    note: z.string().max(300).optional().default(""),
  }).safeParse({
    name: String(formData.get("name") || ""),
    phone: String(formData.get("phone") || ""),
    address: String(formData.get("address") || ""),
    fulfillment: String(formData.get("fulfillment") || "TAKEAWAY"),
    forDate: String(formData.get("forDate") || kolkataParts().date),
    note: String(formData.get("note") || ""),
  });
  if (!order.success) redirect("/kitchen/cart?error=1");
  const linesParsed = z.array(z.object({ id: z.string().min(1), qty: z.number().int().min(1).max(20) })).max(20).safeParse(
    (() => { try { return JSON.parse(String(formData.get("lines") || "[]")); } catch { return null; } })(),
  );
  const lines = linesParsed.success ? linesParsed.data : [];
  const name = order.data.name;
  const phone = normalizePhone(order.data.phone);
  const address = order.data.address;
  const fulfillment = order.data.fulfillment;
  const forDate = order.data.forDate;
  const note = order.data.note;
  const wantSample = formData.get("sample") === "on";
  if (!phone) redirect("/kitchen/cart?error=1");
  const user = await currentUser();
  const prior = await prisma.kitchenOrder.count({ where: { phone, status: { not: "CANCELLED" } } });
  const prebook = forDate > kolkataParts().date;
  const quote = quoteLines(lines, { firstOrder: prior === 0, prebook }, await pricedMenu());
  if (!quote.items.length) redirect("/kitchen/cart?error=1");
  await prisma.kitchenOrder.create({
    data: {
      userId: user?.id,
      name,
      phone,
      address,
      fulfillment,
      forDate: zonedDate(forDate, "12:00"),
      items: quote.items.map((row) => ({
        id: row.item.id,
        nameEn: row.item.nameEn,
        nameTe: row.item.nameTe,
        qty: row.qty,
        unitInr: row.item.priceInr,
      })),
      subtotalInr: quote.subtotal,
      discountInr: quote.discount,
      totalInr: quote.total,
      wantSample,
      firstOrder: prior === 0,
      prebook,
      note,
    },
  });
  await notify({
    type: "KITCHEN",
    titleEn: "Sharvai order",
    titleTe: "షార్వాయ్ ఆర్డర్",
    bodyEn: `${name} · ₹${quote.total}`,
    bodyTe: `${name} · ₹${quote.total}`,
    href: "/admin/kitchen",
  });
  const text = orderMessage({
    name,
    phone,
    address,
    fulfillment,
    forDate,
    items: quote.items,
    subtotal: quote.subtotal,
    discount: quote.discount,
    total: quote.total,
    wantSample,
    prebook,
    firstOrder: prior === 0,
    note,
  });
  redirect(`/kitchen/cart?sent=1&wa=${encodeURIComponent(waLink(KITCHEN.whatsapp, text))}`);
}

export async function addMemberAction(formData: FormData) {
  await requireAdmin();
  const added = z.object({
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().min(10).max(20),
    email: z.string().trim().max(120).optional().default(""),
    planId: z.string().max(80).optional().default(""),
    goal: z.string().max(20).optional().default("HEALTH"),
    level: z.string().max(20).optional().default("BEGINNER"),
    age: z.string().optional().default(""),
    method: z.string().max(20).optional().default("CASH"),
  }).safeParse(Object.fromEntries([...formData.entries()].filter(([, value]) => typeof value === "string")));
  if (!added.success) redirect("/admin/members/new?error=1");
  const name = added.data.name;
  const phone = normalizePhone(added.data.phone);
  const emailRaw = added.data.email.toLowerCase();
  if (!phone) redirect("/admin/members/new?error=1");
  const password = `gym${phone.slice(-4)}`;
  const exists = await prisma.user.findFirst({ where: { OR: [{ phone }, ...(emailRaw ? [{ email: emailRaw }] : [])] } });
  if (exists) redirect("/admin/members/new?error=exists");
  const planId = added.data.planId;
  const user = await prisma.user.create({
    data: {
      name,
      phone,
      email: emailRaw || null,
      passwordHash: await hashPassword(password),
      role: "MEMBER",
      goal: added.data.goal,
      level: added.data.level,
      age: Number(added.data.age) || null,
      membership: {
        create: {
          status: planId ? "ACTIVE" : "TRIAL",
          trialEndsAt: new Date(Date.now() + 10 * 86400000),
          planId: planId || null,
          startDate: planId ? new Date() : null,
          endDate: planId ? null : null,
        },
      },
    },
  });
  if (planId) {
    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (plan) {
      const end = addMonths(new Date(), plan.months);
      await prisma.membership.update({
        where: { userId: user.id },
        data: { status: "ACTIVE", tier: plan.tier === "PREMIUM" ? "PREMIUM" : "MONTHLY", planId, startDate: new Date(), endDate: end },
      });
      await prisma.payment.create({
        data: {
          userId: user.id,
          planId,
          amountInr: plan.priceInr,
          method: added.data.method,
          status: "CONFIRMED",
          note: "Walk-in",
          confirmedAt: new Date(),
        },
      });
    }
  }
  redirect(`/admin/members/${user.id}?password=${encodeURIComponent(password)}`);
}

export async function updateMemberAction(formData: FormData) {
  await requireAdmin();
  const id = formId(formData);
  const name = z.string().trim().min(1).max(80).safeParse(String(formData.get("name") || ""));
  if (!name.success) redirect(`/admin/members/${id}?error=1`);
  await prisma.user.update({
    where: { id },
    data: {
      name: name.data,
      age: Number(formData.get("age")) || null,
      heightCm: Number(formData.get("heightCm")) || null,
      weightKg: Number(formData.get("weightKg")) || null,
      goal: String(formData.get("goal") || "HEALTH"),
      level: String(formData.get("level") || "BEGINNER"),
      injuries: String(formData.get("injuries") || "").slice(0, 400),
      motto: String(formData.get("motto") || "").slice(0, 160),
    },
  });
  revalidatePath(`/admin/members/${id}`);
  redirect(`/admin/members/${id}?saved=1`);
}

export async function membershipStatusAction(formData: FormData) {
  await requireAdmin();
  const userId = formId(formData, "userId");
  const status = z.enum(["FROZEN", "CANCELLED", "ACTIVE", "TRIAL", "FREE"]).safeParse(String(formData.get("status") || ""));
  if (!status.success) redirect("/admin/members");
  await prisma.membership.update({ where: { userId }, data: { status: status.data, tier: status.data === "FREE" ? "FREE" : status.data === "TRIAL" ? "TRIAL" : undefined } });
  revalidatePath("/admin/members");
  redirect(`/admin/members/${userId}`);
}

export async function manualFeeAction(formData: FormData) {
  await requireAdmin();
  const fee = z.object({
    userId: z.string().min(1),
    planId: z.string().min(1),
    method: z.enum(["CASH", "UPI", "PHONEPE"]).default("CASH"),
    amountInr: z.string().optional().default(""),
    note: z.string().max(200).optional().default("Desk"),
  }).safeParse({
    userId: String(formData.get("userId") || ""),
    planId: String(formData.get("planId") || ""),
    method: String(formData.get("method") || "CASH"),
    amountInr: String(formData.get("amountInr") || ""),
    note: String(formData.get("note") || "Desk"),
  });
  if (!fee.success) redirect("/admin/fees?error=1");
  const userId = fee.data.userId;
  const planId = fee.data.planId;
  const method = fee.data.method;
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) redirect("/admin/fees?error=1");
  const amount = Number(fee.data.amountInr || plan.priceInr);
  await prisma.payment.create({
    data: {
      userId,
      planId,
      amountInr: Math.round(amount),
      method,
      status: "CONFIRMED",
      note: fee.data.note,
      confirmedAt: new Date(),
    },
  });
  await extendMembership(userId, planId);
  revalidatePath("/admin/fees");
  redirect("/admin/fees?saved=1");
}

export async function confirmPaymentAction(formData: FormData) {
  await requireAdmin();
  const id = formId(formData);
  const decision = z.enum(["confirm", "reject"]).safeParse(String(formData.get("decision") || ""));
  if (!decision.success) redirect("/admin/fees");
  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment) redirect("/admin/fees");
  if (decision.data === "confirm") {
    await prisma.payment.update({ where: { id }, data: { status: "CONFIRMED", confirmedAt: new Date() } });
    if (payment.planId) await extendMembership(payment.userId, payment.planId);
  } else {
    await prisma.payment.update({ where: { id }, data: { status: "REJECTED" } });
  }
  revalidatePath("/admin/fees");
  redirect("/admin/fees");
}

export async function appointmentDecisionAction(formData: FormData) {
  await requireAdmin();
  const id = formId(formData);
  const status = z.enum(["ACCEPTED", "DECLINED"]).safeParse(String(formData.get("status") || ""));
  if (!status.success) redirect("/admin/appointments");
  await prisma.appointment.update({ where: { id }, data: { status: status.data } });
  revalidatePath("/admin/appointments");
  redirect("/admin/appointments");
}

export async function saveEquipmentAction(formData: FormData) {
  await requireAdmin();
  const id = formId(formData);
  await prisma.equipment.update({
    where: { id },
    data: {
      nameEn: String(formData.get("nameEn") || ""),
      nameTe: String(formData.get("nameTe") || ""),
      musclesEn: String(formData.get("musclesEn") || ""),
      musclesTe: String(formData.get("musclesTe") || ""),
      cuesEn: String(formData.get("cuesEn") || ""),
      cuesTe: String(formData.get("cuesTe") || ""),
      videoUrl: String(formData.get("videoUrl") || ""),
      videoTitle: String(formData.get("videoTitle") || ""),
      videoChannel: String(formData.get("videoChannel") || ""),
    },
  });
  revalidatePath("/admin/equipment");
  redirect(`/admin/equipment/${id}?saved=1`);
}

export async function savePlanAction(formData: FormData) {
  await requireAdmin();
  const id = formId(formData);
  const nameEn = z.string().trim().min(1).max(80).safeParse(String(formData.get("nameEn") || ""));
  const nameTe = z.string().trim().max(80).safeParse(String(formData.get("nameTe") || ""));
  if (!nameEn.success || !nameTe.success) redirect("/admin/plans?error=1");
  await prisma.workoutPlan.update({
    where: { id },
    data: { nameEn: nameEn.data, nameTe: nameTe.data },
  });
  revalidatePath("/admin/plans");
  redirect("/admin/plans?saved=1");
}

export async function saveSettingsAction(formData: FormData) {
  await requireAdmin();
  const entries = [
    ["upiId", String(formData.get("upiId") || "").trim()],
    ["hoursEn", String(formData.get("hoursEn") || "").trim()],
    ["hoursTe", String(formData.get("hoursTe") || "").trim()],
    ["whatsapp", normalizePhone(String(formData.get("whatsapp") || "")) || ""],
  ] as const;
  for (const [key, value] of entries) {
    if (!value) continue;
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function markAlertsAction() {
  await requireAdmin();
  await prisma.notification.updateMany({ data: { read: true } });
  redirect("/admin/notifications");
}

export async function saveExerciseDemoAction(formData: FormData) {
  await requireAdmin();
  const id = formId(formData);
  const demoUrl = z.string().trim().max(400).parse(String(formData.get("demoUrl") || ""));
  const demoSource = z.string().trim().max(200).parse(String(formData.get("demoSource") || ""));
  const demoLicense = z.string().trim().max(80).parse(String(formData.get("demoLicense") || ""));
  if (demoUrl.includes("youtube.com") || demoUrl.includes("youtu.be")) redirect("/admin/exercises?error=youtube");
  const licensed = Boolean(demoUrl && demoSource && demoLicense);
  await prisma.exercise.update({
    where: { id },
    data: {
      demoUrl: licensed ? demoUrl : "",
      demoSource: licensed ? demoSource : "",
      demoLicense: licensed ? demoLicense : "",
      demoStatus: licensed ? "licensed" : "placeholder",
    },
  });
  revalidatePath("/admin/exercises");
  revalidatePath("/exercises");
  redirect("/admin/exercises");
}

export async function logWaterAction(formData: FormData) {
  const user = await requireUser();
  const ml = z.coerce.number().min(50).max(2000).safeParse(formData.get("ml") || 250);
  if (!ml.success) redirect("/app");
  await prisma.waterLog.create({ data: { userId: user.id, ml: Math.round(ml.data) } });
  revalidatePath("/app");
  redirect("/app");
}

export async function logProteinAction(formData: FormData) {
  const user = await requireUser();
  const grams = z.coerce.number().int().min(1).max(200).safeParse(formData.get("grams") || 0);
  if (!grams.success) redirect("/app/progress");
  await prisma.proteinLog.create({ data: { userId: user.id, grams: grams.data } });
  redirect("/app/progress");
}

export async function uploadProfilePhotoAction(formData: FormData) {
  const user = await requireUser();
  if (!storageReady()) redirect("/app/profile?error=storage");
  const file = formData.get("photo");
  if (!(file instanceof File) || !file.type.startsWith("image/")) redirect("/app/profile?error=photo");
  const url = await storeUpload(file, "profiles");
  await prisma.user.update({ where: { id: user.id }, data: { photoUrl: url } });
  redirect("/app/profile?saved=1");
}

export async function deleteMemoryAction(formData: FormData) {
  const user = await requireUser();
  const id = formId(formData);
  await prisma.aiMemory.deleteMany({ where: { id, userId: user.id } });
  redirect("/app/memory");
}

export async function generateDietAction() {
  const user = await requireUser();
  const tier = tierOf(user.membership, user.role);
  if (!canUseDiet(tier)) redirect("/app/nutrition?error=tier");
  const plan = await memberPlan(user.id, user.level);
  const body = generateDietPlan({
    foodPref: user.foodPref,
    goal: user.goal,
    budgetInr: user.budgetInr,
    calorieTarget: calorieTarget(user),
    proteinTarget: proteinTarget(user.weightKg, user.goal),
    trainingDay: Boolean(plan?.days.length),
  });
  await prisma.dietPlan.create({ data: { userId: user.id, title: body.style, body } });
  await prisma.aiMemory.create({ data: { userId: user.id, note: `Diet plan saved: ${body.style}, ${body.totals.protein} g protein.` } });
  redirect("/app/nutrition?saved=1");
}

export async function sendFeedbackAction(formData: FormData) {
  const user = await requireUser();
  const body = z.string().trim().min(3).max(500).safeParse(String(formData.get("body") || ""));
  if (!body.success) redirect("/app/profile?error=feedback");
  await prisma.feedback.create({ data: { userId: user.id, body: body.data } });
  redirect("/app/profile?saved=1");
}

export async function setMemberActiveAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formId(formData);
  const active = z.enum(["0", "1"]).parse(String(formData.get("active") || ""));
  const isActive = active === "1";
  await prisma.user.update({ where: { id }, data: { active: isActive } });
  if (!isActive) await prisma.membership.updateMany({ where: { userId: id }, data: { status: "FROZEN" } });
  await audit(admin.id, isActive ? "member.activate" : "member.deactivate", id);
  redirect(`/admin/members/${id}`);
}

export async function wipeDemoAction() {
  const admin = await requireSuperAdmin();
  const demoMembers = await prisma.user.findMany({ where: { isDemo: true, role: "MEMBER" }, select: { id: true } });
  const ids = demoMembers.map((row) => row.id);
  await prisma.kitchenOrder.deleteMany({ where: { userId: { in: ids } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  await audit(admin.id, "demo.wipe", `${ids.length} demo members`);
  redirect("/admin/settings?saved=1");
}

export async function createEquipmentAction(formData: FormData) {
  const admin = await requireAdmin();
  const nameEn = String(formData.get("nameEn") || "").trim();
  const slug = String(formData.get("slug") || nameEn).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (nameEn.length < 2 || slug.length < 2) redirect("/admin/equipment?error=1");
  let photo = String(formData.get("photoUrl") || "").trim();
  const file = formData.get("photo");
  if (file instanceof File && file.size > 0) {
    if (!storageReady()) redirect("/admin/equipment?error=storage");
    photo = await storeUpload(file, "equipment");
  }
  if (!photo.startsWith("/") && !photo.startsWith("https://")) redirect("/admin/equipment?error=photo");
  await prisma.equipment.create({
    data: {
      slug,
      nameEn,
      nameTe: String(formData.get("nameTe") || nameEn),
      musclesEn: String(formData.get("musclesEn") || ""),
      musclesTe: String(formData.get("musclesTe") || ""),
      cuesEn: String(formData.get("cuesEn") || ""),
      cuesTe: String(formData.get("cuesTe") || ""),
      photo,
      videoUrl: "",
      videoTitle: "",
      videoChannel: "",
      category: String(formData.get("category") || "Machine"),
      sort: 99,
    },
  });
  await audit(admin.id, "equipment.create", slug);
  redirect("/admin/equipment");
}

export async function deleteEquipmentAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formId(formData);
  await prisma.workoutExercise.updateMany({ where: { equipmentId: id }, data: { equipmentId: null } });
  await prisma.workoutLog.updateMany({ where: { equipmentId: id }, data: { equipmentId: null } });
  await prisma.equipment.delete({ where: { id } });
  await audit(admin.id, "equipment.delete", id);
  redirect("/admin/equipment");
}

export async function uploadEquipmentPhotoAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!storageReady()) redirect("/admin/equipment?error=storage");
  const id = formId(formData);
  const file = formData.get("photo");
  if (!(file instanceof File) || !file.type.startsWith("image/")) redirect(`/admin/equipment/${id}?error=photo`);
  const url = await storeUpload(file, "equipment");
  await prisma.equipment.update({ where: { id }, data: { photo: url } });
  await audit(admin.id, "equipment.photo", id);
  redirect(`/admin/equipment/${id}?saved=1`);
}

export async function uploadExerciseVideoAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!storageReady()) redirect("/admin/exercises?error=storage");
  const id = formId(formData);
  const file = formData.get("video");
  const source = String(formData.get("demoSource") || "").trim();
  const license = String(formData.get("demoLicense") || "").trim();
  if (!(file instanceof File) || !file.type.startsWith("video/") || !source || !license) redirect("/admin/exercises?error=video");
  const url = await storeUpload(file, "exercises");
  await prisma.exercise.update({
    where: { id },
    data: { demoUrl: url, demoSource: source, demoLicense: license, demoStatus: "licensed" },
  });
  await audit(admin.id, "exercise.video", id);
  redirect("/admin/exercises");
}

export async function savePlanConfigAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formId(formData);
  await prisma.plan.update({
    where: { id },
    data: {
      priceInr: Math.max(0, Math.round(Number(formData.get("priceInr") || 0))),
      months: Math.max(1, Math.round(Number(formData.get("months") || 1))),
      benefitsEn: String(formData.get("benefitsEn") || "").slice(0, 300),
      tier: ["MONTHLY", "PREMIUM"].includes(String(formData.get("tier") || "")) ? String(formData.get("tier")) : "MONTHLY",
      active: formData.get("active") === "on",
    },
  });
  const trialDays = Math.round(Number(formData.get("trialDays") || 0));
  if (trialDays >= 1 && trialDays <= 30) {
    await prisma.gym.updateMany({ where: { slug: "la-gym" }, data: { trialDays } });
  }
  await audit(admin.id, "plan.update", id);
  redirect("/admin/subscriptions?saved=1");
}

export async function assignTrainerAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = formId(formData, "userId");
  const trainerId = String(formData.get("trainerId") || "") || null;
  if (trainerId) formId(formData, "trainerId");
  await prisma.user.update({ where: { id: userId }, data: { trainerId } });
  await audit(admin.id, "member.trainer", userId);
  redirect(`/admin/members/${userId}`);
}

export async function trainerAssignPlanAction(formData: FormData) {
  const trainer = await requireTrainer();
  const userId = formId(formData, "userId");
  const member = await prisma.user.findUnique({ where: { id: userId } });
  if (!member || member.role !== "MEMBER") redirect("/trainer");
  const built = buildPersonal({
    goal: member.goal,
    level: member.level,
    injuries: member.injuries,
    heightCm: member.heightCm,
    weightKg: member.weightKg,
    name: member.name,
  });
  await saveBuiltPlan(member.id, built, false);
  await audit(trainer.id, "trainer.plan", userId);
  redirect(`/trainer/members/${userId}?saved=1`);
}

export async function trainerEditExerciseAction(formData: FormData) {
  await requireTrainer();
  const edit = z.object({
    id: z.string().min(1),
    sets: z.coerce.number().int().min(1).max(12),
    reps: z.string().trim().min(1).max(20),
    instruction: z.string().trim().max(400).optional().default(""),
  }).safeParse({
    id: String(formData.get("id") || ""),
    sets: String(formData.get("sets") || ""),
    reps: String(formData.get("reps") || ""),
    instruction: String(formData.get("instruction") || ""),
  });
  if (!edit.success) redirect("/trainer");
  const { id, sets, reps, instruction } = edit.data;
  const exercise = await prisma.workoutExercise.findUnique({ where: { id }, include: { day: { include: { plan: true } } } });
  if (!exercise?.day.plan.userId) redirect("/trainer");
  await prisma.workoutExercise.update({ where: { id }, data: { sets, reps, instruction } });
  redirect(`/trainer/members/${exercise.day.plan.userId}?saved=1`);
}

export async function saveRecipeAction(formData: FormData) {
  const admin = await requireAdmin();
  const recipe = parseForm(formData, recipeSchema, "/admin/nutrition?error=1");
  const id = recipe.id.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  let photoUrl = recipe.photoUrl ?? "";
  const file = formData.get("photo");
  if (file instanceof File && file.size > 0) {
    if (!storageReady()) redirect("/admin/nutrition?error=storage");
    photoUrl = await storeUpload(file, "recipes");
  }
  const data = {
    nameEn: recipe.nameEn,
    diet: recipe.diet ?? "veg",
    minutes: recipe.minutes ?? 15,
    costInr: recipe.costInr ?? 40,
    calories: recipe.calories ?? 0,
    protein: recipe.protein ?? 0,
    carbs: recipe.carbs ?? 0,
    fat: recipe.fat ?? 0,
    ingredients: recipe.ingredients ?? "",
    steps: recipe.steps ?? "",
    photoUrl,
    active: recipe.active !== "off",
  };
  await prisma.recipe.upsert({ where: { id }, update: data, create: { id, ...data } });
  await audit(admin.id, "recipe.save", id);
  redirect("/admin/nutrition?saved=1");
}

export async function deleteRecipeAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formId(formData);
  await prisma.recipe.delete({ where: { id } }).catch(() => undefined);
  await audit(admin.id, "recipe.delete", id);
  redirect("/admin/nutrition");
}

export async function saveDietPlanAction(formData: FormData) {
  const admin = await requireAdmin();
  const input = parseForm(formData, dietPlanSchema, "/admin/nutrition?error=1");
  const member = await prisma.user.findUnique({ where: { id: input.userId } });
  if (!member || member.role !== "MEMBER") redirect("/admin/nutrition?error=1");
  const meals = input.meals.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
    const [slot, name] = line.split(":");
    return { slot: (slot || "Meal").trim(), name: (name || line).trim(), calories: 0, protein: 0 };
  });
  await prisma.dietPlan.create({
    data: { userId: member.id, title: input.title, body: { meals, totals: { calories: 0, protein: 0, carbs: 0, fat: 0, costInr: 0 } } },
  });
  await audit(admin.id, "diet.create", member.id);
  redirect("/admin/nutrition?saved=1");
}

export async function deleteDietPlanAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = formId(formData);
  await prisma.dietPlan.delete({ where: { id } }).catch(() => undefined);
  await audit(admin.id, "diet.delete", id);
  redirect("/admin/nutrition");
}

export async function trainerReplyAction(formData: FormData) {
  await requireTrainer();
  const id = formId(formData);
  const reply = z.string().trim().max(500).parse(String(formData.get("reply") || ""));
  if (reply) await prisma.feedback.update({ where: { id }, data: { reply } });
  redirect("/trainer");
}

export async function saveReminderSettingsAction(formData: FormData) {
  const admin = await requireAdmin();
  const entries = [
    ["reminderDays", String(formData.get("reminderDays") || "7,3,1,0")],
    ["reminderTemplate", String(formData.get("reminderTemplate") || "").slice(0, 300)],
    ["aiEnabled", formData.get("aiEnabled") === "on" ? "1" : "0"],
    ["aiFreeLimit", String(Math.max(1, Math.round(Number(formData.get("aiFreeLimit") || 5))))],
  ] as const;
  for (const [key, value] of entries) {
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  await audit(admin.id, "settings.reminders", entries[0][1]);
  redirect("/admin/settings?saved=1");
}

export async function saveMenuPriceAction(formData: FormData) {
  const admin = await requireAdmin();
  const price = z.object({
    id: z.string().min(1).max(80),
    priceInr: z.coerce.number().int().min(0).max(100000),
    nameEn: z.string().trim().max(80).optional().default(""),
  }).safeParse({
    id: String(formData.get("id") || ""),
    priceInr: String(formData.get("priceInr") || "0"),
    nameEn: String(formData.get("nameEn") || ""),
  });
  if (!price.success) redirect("/admin/kitchen?error=price");
  const id = price.data.id;
  const priceInr = price.data.priceInr;
  const nameEn = price.data.nameEn || id;
  await prisma.menuPrice.upsert({
    where: { id },
    update: { priceInr, active: formData.get("active") === "on" },
    create: { id, nameEn, priceInr, active: true },
  });
  await audit(admin.id, "menu.price", id);
  redirect("/admin/kitchen?saved=1");
}

export async function kitchenStatusAction(formData: FormData) {
  await requireAdmin();
  const id = formId(formData);
  const status = z.enum(["SEEN", "DONE", "CANCELLED"]).safeParse(String(formData.get("status") || ""));
  if (!status.success) redirect("/admin/kitchen");
  await prisma.kitchenOrder.update({ where: { id }, data: { status: status.data } });
  revalidatePath("/admin/kitchen");
  redirect("/admin/kitchen");
}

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
import { formId, formText } from "./validate";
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
  const name = String(formData.get("name") || "").trim();
  const phone = normalizePhone(String(formData.get("phone") || ""));
  const emailRaw = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const goal = String(formData.get("goal") || "HEALTH");
  const planChoice = String(formData.get("planChoice") || "TRIAL");
  if (name.length < 2 || !phone || password.length < 6) redirect("/signup?error=1");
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
  const weight = Number(formData.get("weightKg"));
  const height = Number(formData.get("heightCm"));
  const age = Number(formData.get("age"));
  const weeklyGoal = Number(formData.get("weeklyGoal"));
  const data = {
    name: String(formData.get("name") || user.name).trim() || user.name,
    age: Number.isFinite(age) && age > 0 ? Math.round(age) : null,
    heightCm: Number.isFinite(height) && height > 0 ? Math.round(height) : null,
    weightKg: Number.isFinite(weight) && weight > 0 ? weight : null,
    goal: String(formData.get("goal") || user.goal),
    level: String(formData.get("level") || user.level),
    injuries: String(formData.get("injuries") || "").slice(0, 400),
    motto: String(formData.get("motto") || "").slice(0, 160),
    weeklyGoal: [2, 3, 4, 5].includes(weeklyGoal) ? weeklyGoal : 3,
    gender: ["MALE", "FEMALE", "OTHER"].includes(String(formData.get("gender") || "")) ? String(formData.get("gender")) : user.gender,
    foodPref: ["VEG", "EGG", "NONVEG"].includes(String(formData.get("foodPref") || "")) ? String(formData.get("foodPref")) : user.foodPref,
    restrictions: String(formData.get("restrictions") || "").slice(0, 300),
    budgetInr: Number(formData.get("budgetInr")) > 0 ? Math.round(Number(formData.get("budgetInr"))) : null,
    aiShareProgress: formData.get("aiShareProgress") === "on",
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
  const next = String(formData.get("nextPassword") || "");
  const current = String(formData.get("current") || "");
  if (next.length < 6 || !(await checkPassword(current, user.passwordHash))) {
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
  const sets = Number(formData.get("sets"));
  const reps = Number(formData.get("reps"));
  const weightKg = Number(formData.get("weightKg") || 0);
  const nameEn = String(formData.get("nameEn") || "Workout").slice(0, 80);
  const nameTe = String(formData.get("nameTe") || "").slice(0, 80);
  const equipmentId = String(formData.get("equipmentId") || "");
  if (sets < 1 || reps < 1) redirect("/app/track?error=1");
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
  const date = String(formData.get("date") || "");
  const time = String(formData.get("time") || "");
  const type = String(formData.get("type") || "VISIT") === "PT" ? "PT" : "VISIT";
  if (type === "PT") {
    const { canBookTrainer, tierOf } = await import("./tiers");
    if (!canBookTrainer(tierOf(user.membership, user.role))) redirect("/app/appointments?error=premium");
  }
  const note = String(formData.get("note") || "").slice(0, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) redirect("/app/appointments?error=1");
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
  const planId = String(formData.get("planId") || "");
  const result = await claimPayment(user.id, planId);
  if (!result.ok) redirect("/plans?error=1");
  redirect("/app/pay?pending=1");
}

export async function placeOrderAction(formData: FormData) {
  const raw = String(formData.get("lines") || "[]");
  let lines: { id: string; qty: number }[] = [];
  try {
    const parsed = JSON.parse(raw) as { id: string; qty: number }[];
    if (Array.isArray(parsed)) lines = parsed;
  } catch {
    lines = [];
  }
  const name = String(formData.get("name") || "").trim();
  const phone = normalizePhone(String(formData.get("phone") || ""));
  const address = String(formData.get("address") || "").slice(0, 300);
  const fulfillment = String(formData.get("fulfillment") || "TAKEAWAY") === "DELIVERY" ? "DELIVERY" : "TAKEAWAY";
  const forDate = String(formData.get("forDate") || kolkataParts().date);
  const note = String(formData.get("note") || "").slice(0, 300);
  const wantSample = formData.get("sample") === "on";
  if (name.length < 2 || !phone || !/^\d{4}-\d{2}-\d{2}$/.test(forDate)) redirect("/kitchen/cart?error=1");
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
  const name = String(formData.get("name") || "").trim();
  const phone = normalizePhone(String(formData.get("phone") || ""));
  const emailRaw = String(formData.get("email") || "").trim().toLowerCase();
  if (name.length < 2 || !phone) redirect("/admin/members/new?error=1");
  const password = `gym${phone.slice(-4)}`;
  const exists = await prisma.user.findFirst({ where: { OR: [{ phone }, ...(emailRaw ? [{ email: emailRaw }] : [])] } });
  if (exists) redirect("/admin/members/new?error=exists");
  const planId = String(formData.get("planId") || "");
  const user = await prisma.user.create({
    data: {
      name,
      phone,
      email: emailRaw || null,
      passwordHash: await hashPassword(password),
      role: "MEMBER",
      goal: String(formData.get("goal") || "HEALTH"),
      level: String(formData.get("level") || "BEGINNER"),
      age: Number(formData.get("age")) || null,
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
        data: { status: "ACTIVE", planId, startDate: new Date(), endDate: end },
      });
      await prisma.payment.create({
        data: {
          userId: user.id,
          planId,
          amountInr: plan.priceInr,
          method: String(formData.get("method") || "CASH"),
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
  const id = String(formData.get("id") || "");
  await prisma.user.update({
    where: { id },
    data: {
      name: String(formData.get("name") || "").trim(),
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
  const userId = String(formData.get("userId") || "");
  const status = String(formData.get("status") || "");
  if (!["FROZEN", "CANCELLED", "ACTIVE", "TRIAL"].includes(status)) redirect("/admin/members");
  await prisma.membership.update({ where: { userId }, data: { status } });
  revalidatePath("/admin/members");
  redirect(`/admin/members/${userId}`);
}

export async function manualFeeAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId") || "");
  const planId = String(formData.get("planId") || "");
  const method = String(formData.get("method") || "CASH");
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) redirect("/admin/fees?error=1");
  const amount = Number(formData.get("amountInr") || plan.priceInr);
  await prisma.payment.create({
    data: {
      userId,
      planId,
      amountInr: Math.round(amount),
      method: ["CASH", "UPI", "PHONEPE"].includes(method) ? method : "CASH",
      status: "CONFIRMED",
      note: String(formData.get("note") || "Desk"),
      confirmedAt: new Date(),
    },
  });
  await extendMembership(userId, planId);
  revalidatePath("/admin/fees");
  redirect("/admin/fees?saved=1");
}

export async function confirmPaymentAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const decision = String(formData.get("decision") || "");
  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment) redirect("/admin/fees");
  if (decision === "confirm") {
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
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (!["ACCEPTED", "DECLINED"].includes(status)) redirect("/admin/appointments");
  await prisma.appointment.update({ where: { id }, data: { status } });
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
  const id = String(formData.get("id") || "");
  await prisma.workoutPlan.update({
    where: { id },
    data: {
      nameEn: String(formData.get("nameEn") || ""),
      nameTe: String(formData.get("nameTe") || ""),
    },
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
  const id = String(formData.get("id") || "");
  const demoUrl = String(formData.get("demoUrl") || "").trim();
  const demoSource = String(formData.get("demoSource") || "").trim();
  const demoLicense = String(formData.get("demoLicense") || "").trim();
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
  const ml = Number(formData.get("ml") || 250);
  if (!Number.isFinite(ml) || ml < 50 || ml > 2000) redirect("/app");
  await prisma.waterLog.create({ data: { userId: user.id, ml: Math.round(ml) } });
  revalidatePath("/app");
  redirect("/app");
}

export async function logProteinAction(formData: FormData) {
  const user = await requireUser();
  const grams = Number(formData.get("grams") || 0);
  if (!Number.isFinite(grams) || grams < 1 || grams > 200) redirect("/app/progress");
  await prisma.proteinLog.create({ data: { userId: user.id, grams: Math.round(grams) } });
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
  const id = String(formData.get("id") || "");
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
  const body = String(formData.get("body") || "").trim().slice(0, 500);
  if (body.length < 3) redirect("/app/profile?error=feedback");
  await prisma.feedback.create({ data: { userId: user.id, body } });
  redirect("/app/profile?saved=1");
}

export async function setMemberActiveAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const active = String(formData.get("active") || "") === "1";
  await prisma.user.update({ where: { id }, data: { active } });
  if (!active) await prisma.membership.updateMany({ where: { userId: id }, data: { status: "FROZEN" } });
  await audit(admin.id, active ? "member.activate" : "member.deactivate", id);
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
  const id = String(formData.get("id") || "");
  await prisma.workoutExercise.updateMany({ where: { equipmentId: id }, data: { equipmentId: null } });
  await prisma.workoutLog.updateMany({ where: { equipmentId: id }, data: { equipmentId: null } });
  await prisma.equipment.delete({ where: { id } });
  await audit(admin.id, "equipment.delete", id);
  redirect("/admin/equipment");
}

export async function uploadEquipmentPhotoAction(formData: FormData) {
  const admin = await requireAdmin();
  if (!storageReady()) redirect("/admin/equipment?error=storage");
  const id = String(formData.get("id") || "");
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
  const id = String(formData.get("id") || "");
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
  const id = String(formData.get("id") || "");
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
  const userId = String(formData.get("userId") || "");
  const trainerId = String(formData.get("trainerId") || "") || null;
  await prisma.user.update({ where: { id: userId }, data: { trainerId } });
  await audit(admin.id, "member.trainer", userId);
  redirect(`/admin/members/${userId}`);
}

export async function trainerAssignPlanAction(formData: FormData) {
  const trainer = await requireTrainer();
  const userId = String(formData.get("userId") || "");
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
  const id = String(formData.get("id") || "");
  const sets = Math.round(Number(formData.get("sets") || 0));
  const reps = String(formData.get("reps") || "").trim().slice(0, 20);
  const instruction = String(formData.get("instruction") || "").trim().slice(0, 400);
  if (!id || sets < 1 || sets > 12 || !reps) redirect("/trainer");
  const exercise = await prisma.workoutExercise.findUnique({ where: { id }, include: { day: { include: { plan: true } } } });
  if (!exercise?.day.plan.userId) redirect("/trainer");
  await prisma.workoutExercise.update({ where: { id }, data: { sets, reps, instruction } });
  redirect(`/trainer/members/${exercise.day.plan.userId}?saved=1`);
}

export async function saveRecipeAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const nameEn = String(formData.get("nameEn") || "").trim();
  if (id.length < 2 || nameEn.length < 2) redirect("/admin/nutrition?error=1");
  let photoUrl = String(formData.get("photoUrl") || "");
  const file = formData.get("photo");
  if (file instanceof File && file.size > 0) {
    if (!storageReady()) redirect("/admin/nutrition?error=storage");
    photoUrl = await storeUpload(file, "recipes");
  }
  const data = {
    nameEn,
    diet: String(formData.get("diet") || "veg"),
    minutes: Math.max(1, Math.round(Number(formData.get("minutes") || 10))),
    costInr: Math.max(0, Math.round(Number(formData.get("costInr") || 0))),
    calories: Math.max(0, Math.round(Number(formData.get("calories") || 0))),
    protein: Math.max(0, Math.round(Number(formData.get("protein") || 0))),
    carbs: Math.max(0, Math.round(Number(formData.get("carbs") || 0))),
    fat: Math.max(0, Math.round(Number(formData.get("fat") || 0))),
    ingredients: String(formData.get("ingredients") || ""),
    steps: String(formData.get("steps") || ""),
    photoUrl,
    active: formData.get("active") !== "off",
  };
  await prisma.recipe.upsert({ where: { id }, update: data, create: { id, ...data } });
  await audit(admin.id, "recipe.save", id);
  redirect("/admin/nutrition?saved=1");
}

export async function deleteRecipeAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) await prisma.recipe.delete({ where: { id } }).catch(() => undefined);
  await audit(admin.id, "recipe.delete", id);
  redirect("/admin/nutrition");
}

export async function trainerReplyAction(formData: FormData) {
  await requireTrainer();
  const id = String(formData.get("id") || "");
  const reply = String(formData.get("reply") || "").trim().slice(0, 500);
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
  const id = String(formData.get("id") || "");
  const priceInr = Math.round(Number(formData.get("priceInr") || 0));
  const nameEn = String(formData.get("nameEn") || id);
  if (!id || priceInr < 0) redirect("/admin/kitchen?error=price");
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
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (!["SEEN", "DONE", "CANCELLED"].includes(status)) redirect("/admin/kitchen");
  await prisma.kitchenOrder.update({ where: { id }, data: { status } });
  revalidatePath("/admin/kitchen");
  redirect("/admin/kitchen");
}

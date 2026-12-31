"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, clearSession, currentUser, hashPassword, requireAdmin, requireUser, setSessionCookie, signSession } from "./auth";
import { buildPersonal } from "./catalog";
import { claimPayment, extendMembership, notify } from "./coach/tools";
import { prisma } from "./db";
import { addMonths, kolkataParts, normalizePhone, waLink, zonedDate } from "./gym";
import { homeForRole } from "./roles";
import { KITCHEN, orderMessage, quoteLines } from "./kitchen";
import { saveBuiltPlan } from "./plans";
import { getSettings } from "./settings";

function safeNext(value: FormDataEntryValue | null, fallback: string) {
  const next = String(value || "");
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export async function loginAction(formData: FormData) {
  const ident = String(formData.get("ident") || "").trim();
  const password = String(formData.get("password") || "");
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
        create: {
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
  const quote = quoteLines(lines, { firstOrder: prior === 0, prebook });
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
  const id = String(formData.get("id") || "");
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

export async function kitchenStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  if (!["SEEN", "DONE", "CANCELLED"].includes(status)) redirect("/admin/kitchen");
  await prisma.kitchenOrder.update({ where: { id }, data: { status } });
  revalidatePath("/admin/kitchen");
  redirect("/admin/kitchen");
}

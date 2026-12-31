import { EXERCISE_ALIASES, buildPersonal } from "../catalog";
import { addMonths, formatWhen, kolkataParts, waLink, zonedDate } from "../gym";
import { getSettings } from "../settings";
import { KITCHEN, orderMessage, quoteLines } from "../kitchen";
import { pricedMenu } from "../menu";
import { memberPlan, saveBuiltPlan } from "../plans";
import { prisma } from "../db";

export type Pending =
  | { type: "appointment"; appointmentType: "VISIT" | "PT"; whenAt: string; note: string }
  | { type: "cancel_appointment"; id: string }
  | { type: "payment"; planId: string }
  | {
      type: "kitchen";
      lines: { id: string; qty: number }[];
      fulfillment: "DELIVERY" | "TAKEAWAY";
      forDate: string;
      address: string;
      wantSample: boolean;
      note: string;
    };

export async function notify(input: {
  type: string;
  titleEn: string;
  titleTe: string;
  bodyEn: string;
  bodyTe: string;
  href: string;
}) {
  await prisma.notification.create({ data: input });
}

export async function loadMember(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: { membership: { include: { plan: true } } },
  });
}

export async function toolProfile(userId: string) {
  const user = await loadMember(userId);
  if (!user) return { error: "no user" };
  return {
    name: user.name,
    phone: user.phone,
    age: user.age,
    gender: user.gender,
    heightCm: user.heightCm,
    weightKg: user.weightKg,
    goal: user.goal,
    level: user.level,
    injuries: user.injuries,
    motto: user.motto,
    weeklyGoal: user.weeklyGoal,
    foodPref: user.foodPref,
    restrictions: user.restrictions,
    budgetInr: user.budgetInr,
    shareProgress: user.aiShareProgress,
  };
}

export async function toolMembership(userId: string) {
  const user = await loadMember(userId);
  const settings = await getSettings();
  const plans = await prisma.plan.findMany({ where: { active: true }, orderBy: { sort: "asc" } });
  const pending = await prisma.payment.findMany({
    where: { userId, status: "PENDING" },
    include: { plan: true },
  });
  return {
    membership: user?.membership
      ? {
          status: user.membership.status,
          plan: user.membership.plan?.nameEn ?? null,
          priceInr: user.membership.plan?.priceInr ?? null,
          trialEndsAt: user.membership.trialEndsAt,
          endDate: user.membership.endDate,
        }
      : null,
    pendingPayments: pending.map((payment) => ({
      amountInr: payment.amountInr,
      plan: payment.plan?.nameEn,
    })),
    plans: plans.map((plan) => ({ id: plan.id, nameEn: plan.nameEn, nameTe: plan.nameTe, months: plan.months, priceInr: plan.priceInr })),
    upiId: settings.upiId,
    phone: settings.whatsapp,
  };
}

export async function toolEquipment(query?: string) {
  const all = await prisma.equipment.findMany({ orderBy: { sort: "asc" } });
  const q = (query || "").trim().toLowerCase();
  const rows = q
    ? all.filter((item) =>
        `${item.nameEn} ${item.nameTe} ${item.musclesEn} ${item.slug}`.toLowerCase().includes(q),
      )
    : all;
  return rows.slice(0, 8).map((item) => ({
    slug: item.slug,
    nameEn: item.nameEn,
    nameTe: item.nameTe,
    musclesEn: item.musclesEn,
    musclesTe: item.musclesTe,
    cuesEn: item.cuesEn,
    cuesTe: item.cuesTe,
    photo: item.photo,
    href: `/equipment/${item.slug}`,
  }));
}

export async function toolPlan(userId: string) {
  const user = await loadMember(userId);
  if (!user) return null;
  const plan = await memberPlan(userId, user.level);
  if (!plan) return null;
  const dayIndex = new Date().getDay() % Math.max(plan.days.length, 1);
  return {
    nameEn: plan.nameEn,
    nameTe: plan.nameTe,
    summaryEn: plan.summaryEn,
    summaryTe: plan.summaryTe,
    today: plan.days[dayIndex]
      ? {
          nameEn: plan.days[dayIndex].nameEn,
          nameTe: plan.days[dayIndex].nameTe,
          exercises: plan.days[dayIndex].exercises.map((exercise) => ({
            nameEn: exercise.nameEn,
            nameTe: exercise.nameTe,
            sets: exercise.sets,
            reps: exercise.reps,
            photo: exercise.equipment?.photo ?? null,
          })),
        }
      : null,
    href: `/app/workouts/${plan.id}`,
  };
}

export async function toolGenerate(userId: string) {
  const user = await loadMember(userId);
  if (!user) return null;
  const built = buildPersonal({
    goal: user.goal,
    level: user.level,
    injuries: user.injuries,
    heightCm: user.heightCm,
    weightKg: user.weightKg,
    name: user.name,
  });
  const saved = await saveBuiltPlan(userId, built, false);
  return { id: saved.id, nameEn: saved.nameEn, nameTe: saved.nameTe, summaryEn: saved.summaryEn, summaryTe: saved.summaryTe };
}

export async function toolLog(userId: string, text: string) {
  const parsed = parseWorkout(text);
  if (!parsed) return { ok: false as const };
  const equipment = await prisma.equipment.findUnique({ where: { slug: parsed.slug } });
  await prisma.workoutLog.create({
    data: {
      userId,
      equipmentId: equipment?.id,
      nameEn: parsed.nameEn,
      nameTe: parsed.nameTe,
      sets: parsed.sets,
      reps: parsed.reps,
      weightKg: parsed.weightKg,
      source: "coach",
    },
  });
  return { ok: true as const, ...parsed };
}

export function parseWorkout(text: string) {
  const match =
    text.match(/(\d+)\s*[x×]\s*(\d+)(?:[^\d]{0,16}(\d+(?:\.\d+)?)\s*(?:kg|kgs|కేజీ|కిలో))?/i) ||
    text.match(/(\d+)\s*(?:sets|సెట్లు)\D{0,12}(\d+)(?:[^\d]{0,16}(\d+(?:\.\d+)?)\s*(?:kg|kgs|కేజీ|కిలో))?/i);
  if (!match) return null;
  const sets = Number(match[1]);
  const reps = Number(match[2]);
  const weightKg = match[3] ? Number(match[3]) : 0;
  if (sets < 1 || sets > 30 || reps < 1 || reps > 200) return null;
  const alias = EXERCISE_ALIASES.find((item) => item.test.test(text));
  return {
    sets,
    reps,
    weightKg,
    slug: alias?.slug ?? "dumbbells",
    nameEn: alias?.nameEn ?? "Workout",
    nameTe: alias?.nameTe ?? "వ్యాయామం",
  };
}

export async function toolGymInfo() {
  const settings = await getSettings();
  const plans = await prisma.plan.findMany({ where: { active: true }, orderBy: { sort: "asc" } });
  return {
    name: "La Gym",
    owner: "Prasanna Kumar",
    locationEn: "Beside Extramart and Gopal Reddy Statue",
    locationTe: "ఎక్స్‌ట్రామార్ట్ మరియు గోపాల్ రెడ్డి విగ్రహం పక్కన",
    hoursEn: settings.hoursEn,
    hoursTe: settings.hoursTe,
    phone: settings.whatsapp,
    upiId: settings.upiId,
    trialDays: 10,
    plans: plans.map((plan) => ({ nameEn: plan.nameEn, nameTe: plan.nameTe, priceInr: plan.priceInr, months: plan.months })),
    faqsEn: [
      "Bring indoor shoes, a towel and a water bottle.",
      "There is no class timetable. You train on the machines, and you can book a visit or a PT slot.",
      "New members get 10 days with every member feature open.",
      "Pay by PhonePe, UPI or cash. The desk confirms it.",
      "Sharvai Kitchen cooks high-protein grill and tandoori food. Order in the app.",
    ],
    faqsTe: [
      "ఇండోర్ షూస్, టవెల్, నీళ్ల బాటిల్ తీసుకురండి.",
      "క్లాస్ టైమ్‌టేబుల్ లేదు. మెషిన్ల మీద వ్యాయామం. విజిట్ లేదా పీటీ స్లాట్ బుక్ చేసుకోవచ్చు.",
      "కొత్త సభ్యులకు 10 రోజులు అన్ని సౌకర్యాలు తెరిచి ఉంటాయి.",
      "ఫోన్‌పే, యూపీఐ లేదా క్యాష్. డెస్క్ నిర్ధారిస్తుంది.",
      "షార్వాయ్ కిచెన్ హై ప్రోటీన్ గ్రిల్, తందూరి. యాప్‌లో ఆర్డర్ చేయండి.",
    ],
  };
}

export async function createAppointment(userId: string, input: { appointmentType: "VISIT" | "PT"; whenAt: string; note: string }) {
  const when = new Date(input.whenAt);
  if (Number.isNaN(when.getTime()) || when.getTime() < Date.now() - 5 * 60 * 1000) {
    return { ok: false as const, error: "time" };
  }
  const user = await loadMember(userId);
  const row = await prisma.appointment.create({
    data: {
      userId,
      type: input.appointmentType,
      whenAt: when,
      note: input.note.slice(0, 400),
      status: "PENDING",
    },
  });
  await notify({
    type: "APPOINTMENT",
    titleEn: "New appointment request",
    titleTe: "కొత్త అపాయింట్‌మెంట్",
    bodyEn: `${user?.name ?? "Member"} · ${input.appointmentType} · ${formatWhen(when)}`,
    bodyTe: `${user?.name ?? "సభ్యుడు"} · ${input.appointmentType === "PT" ? "పీటీ" : "విజిట్"} · ${formatWhen(when)}`,
    href: "/admin/appointments",
  });
  const settings = await getSettings();
  const message = `La Gym appointment request\n${user?.name ?? ""} ${user?.phone ?? ""}\n${input.appointmentType} ${formatWhen(when)}\n${input.note}`;
  return {
    ok: true as const,
    id: row.id,
    when: formatWhen(when),
    whatsapp: waLink(`91${settings.whatsapp}`, message),
  };
}

export async function cancelAppointment(userId: string, id: string) {
  const row = await prisma.appointment.findFirst({ where: { id, userId } });
  if (!row || row.status === "DECLINED" || row.status === "CANCELLED") return { ok: false as const };
  await prisma.appointment.update({ where: { id }, data: { status: "CANCELLED" } });
  return { ok: true as const, when: formatWhen(row.whenAt) };
}

export async function claimPayment(userId: string, planId: string) {
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  const user = await loadMember(userId);
  if (!plan || !user) return { ok: false as const };
  await prisma.payment.create({
    data: {
      userId,
      planId: plan.id,
      amountInr: plan.priceInr,
      method: "PHONEPE",
      status: "PENDING",
      note: "Member says they paid",
    },
  });
  await notify({
    type: "PAYMENT",
    titleEn: "Payment to confirm",
    titleTe: "నిర్ధారించాల్సిన చెల్లింపు",
    bodyEn: `${user.name} · ${plan.nameEn} · ₹${plan.priceInr}`,
    bodyTe: `${user.name} · ${plan.nameTe} · ₹${plan.priceInr}`,
    href: "/admin/fees",
  });
  return { ok: true as const, amountInr: plan.priceInr, planEn: plan.nameEn, planTe: plan.nameTe };
}

export async function placeKitchen(userId: string, pending: Extract<Pending, { type: "kitchen" }>) {
  const user = await loadMember(userId);
  if (!user) return { ok: false as const };
  const prior = await prisma.kitchenOrder.count({ where: { phone: user.phone, status: { not: "CANCELLED" } } });
  const today = kolkataParts().date;
  const prebook = pending.forDate > today;
  const quote = quoteLines(pending.lines, { firstOrder: prior === 0, prebook }, await pricedMenu());
  if (!quote.items.length) return { ok: false as const };
  const forDate = zonedDate(pending.forDate, "12:00");
  await prisma.kitchenOrder.create({
    data: {
      userId,
      name: user.name,
      phone: user.phone,
      address: pending.address.slice(0, 300),
      fulfillment: pending.fulfillment,
      forDate,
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
      wantSample: pending.wantSample,
      firstOrder: prior === 0,
      prebook,
      note: pending.note.slice(0, 300),
      status: "NEW",
    },
  });
  await notify({
    type: "KITCHEN",
    titleEn: "Sharvai order",
    titleTe: "షార్వాయ్ ఆర్డర్",
    bodyEn: `${user.name} · ₹${quote.total}`,
    bodyTe: `${user.name} · ₹${quote.total}`,
    href: "/admin/kitchen",
  });
  const text = orderMessage({
    name: user.name,
    phone: user.phone,
    address: pending.address,
    fulfillment: pending.fulfillment,
    forDate: pending.forDate,
    items: quote.items,
    subtotal: quote.subtotal,
    discount: quote.discount,
    total: quote.total,
    wantSample: pending.wantSample,
    prebook,
    firstOrder: prior === 0,
    note: pending.note,
  });
  return { ok: true as const, total: quote.total, whatsapp: waLink(KITCHEN.whatsapp, text) };
}

export async function extendMembership(userId: string, planId: string) {
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return;
  const membership = await prisma.membership.findUnique({ where: { userId } });
  const now = new Date();
  const stillActive = membership?.status === "ACTIVE" && membership.endDate && membership.endDate > now;
  const endBase = stillActive && membership?.endDate ? membership.endDate : now;
  await prisma.membership.upsert({
    where: { userId },
    update: {
      status: "ACTIVE",
      tier: plan.tier === "PREMIUM" ? "PREMIUM" : "MONTHLY",
      planId,
      startDate: stillActive && membership?.startDate ? membership.startDate : now,
      endDate: addMonths(endBase, plan.months),
    },
    create: {
      userId,
      status: "ACTIVE",
      tier: plan.tier === "PREMIUM" ? "PREMIUM" : "MONTHLY",
      planId,
      startDate: now,
      endDate: addMonths(now, plan.months),
      trialEndsAt: now,
    },
  });
}

export async function executePending(userId: string, pending: Pending) {
  if (pending.type === "appointment") return createAppointment(userId, pending);
  if (pending.type === "cancel_appointment") return cancelAppointment(userId, pending.id);
  if (pending.type === "payment") return claimPayment(userId, pending.planId);
  return placeKitchen(userId, pending);
}

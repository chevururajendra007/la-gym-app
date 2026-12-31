import type { Lang } from "../gym";
import { formatWhen, kolkataParts, waLink, zonedDate } from "../gym";
import { KITCHEN, MENU, proteinTarget } from "../kitchen";
import {
  loadMember,
  parseWorkout,
  toolEquipment,
  toolGenerate,
  toolGymInfo,
  toolLog,
  toolMembership,
  toolPlan,
  toolProfile,
  type Pending,
} from "./tools";

export type CoachCard = {
  kind: "plan" | "sets" | "meal" | "macros" | "safety";
  title: string;
  lines: string[];
};

export type CoachReply = {
  reply: string;
  pending: Pending | null;
  links: { href: string; label: string }[];
  cards?: CoachCard[];
};

function yes(text: string) {
  return /^(yes|ok|okay|confirm|sure|అవును|సరే|ఓకే)\b/i.test(text.trim());
}

function wantsTelugu(text: string, lang: Lang) {
  return /[\u0C00-\u0C7F]/.test(text) || lang === "te";
}

function shiftDate(days: number) {
  const base = zonedDate(kolkataParts().date, "12:00");
  base.setUTCDate(base.getUTCDate() + days);
  return kolkataParts(base).date;
}

function parseSlot(text: string): { whenAt: string; label: string } | null {
  let dayOffset = 0;
  if (/tomorrow|రేపు/i.test(text)) dayOffset = 1;
  else if (/day after|ఎల్లుండి/i.test(text)) dayOffset = 2;
  const clock = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
  const evening = /pm|evening|సాయంత్రం|రాత్రి/i.test(text);
  const morning = /am|morning|ఉదయం/i.test(text);
  if (!clock && !evening && !morning) return null;
  let hour = clock ? Number(clock[1]) : evening ? 18 : 7;
  const minute = clock?.[2] ? Number(clock[2]) : 0;
  const marker = (clock?.[3] || "").toLowerCase();
  if ((marker === "pm" || evening) && hour < 12) hour += 12;
  if ((marker === "am" || morning) && hour === 12) hour = 0;
  if (!clock && evening) hour = 18;
  if (!clock && morning) hour = 7;
  if (hour > 23 || minute > 59) return null;
  const date = shiftDate(dayOffset);
  const when = zonedDate(date, `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
  return { whenAt: when.toISOString(), label: formatWhen(when) };
}

export async function fallbackCoach(userId: string, text: string, lang: Lang): Promise<CoachReply> {
  const te = wantsTelugu(text, lang);
  const say = (en: string, teText: string) => (te ? teText : en);
  const links: CoachReply["links"] = [];

  if (/doctor|నొప్పి|pain|hurt|injury|గాయం|మోకాల|నడుము|భుజ/i.test(text)) {
    const user = await loadMember(userId);
    return {
      reply: say(
        `I can't diagnose that. Please see a doctor before you train through pain. ${user?.injuries ? "I already have this note on your profile: " + user.injuries + ". " : ""}If you want, I can rebuild your week and leave out knee, back or shoulder movements that usually aggravate it. Say "make my plan".`,
        `నేను వైద్య నిర్ధారణ చేయలేను. నొప్పితో వ్యాయామం చేయకముందు డాక్టర్‌ను కలవండి. ${user?.injuries ? "మీ ప్రొఫైల్‌లో ఇది ఉంది: " + user.injuries + ". " : ""}కావాలంటే మోకాలు, నడుము, భుజం వ్యాయామాలు లేకుండా వారం ప్లాన్ మళ్లీ తయారు చేస్తాను. "ప్లాన్ చేయి" అనండి.`,
      ),
      pending: null,
      links: [{ href: "/app/profile", label: say("Update injuries", "గాయం నమోదు") }],
    };
  }

  const logged = parseWorkout(text);
  if (logged && /x|×|set|సెట్|kg|కేజీ|కిలో/i.test(text)) {
    const saved = await toolLog(userId, text);
    if (saved.ok) {
      return {
        reply: say(
          `Logged ${saved.nameEn}: ${saved.sets} × ${saved.reps}${saved.weightKg ? ` at ${saved.weightKg} kg` : ""}.`,
          `${saved.nameTe} నమోదు అయింది: ${saved.sets} × ${saved.reps}${saved.weightKg ? `, ${saved.weightKg} కిలోలు` : ""}.`,
        ),
        pending: null,
        links: [{ href: "/app/progress", label: say("See progress", "పురోగతి") }],
      };
    }
  }

  if (/cancel|రద్దు/i.test(text) && /appoint|book|slot|బుక్|అపాయింట్/i.test(text)) {
    const upcoming = await import("../db").then(({ prisma }) =>
      prisma.appointment.findFirst({
        where: { userId, status: { in: ["PENDING", "ACCEPTED"] }, whenAt: { gte: new Date() } },
        orderBy: { whenAt: "asc" },
      }),
    );
    if (!upcoming) {
      return { reply: say("You have no upcoming booking to cancel.", "రద్దు చేయాల్సిన బుకింగ్ లేదు."), pending: null, links };
    }
    return {
      reply: say(
        `Cancel the ${upcoming.type === "PT" ? "PT" : "visit"} on ${formatWhen(upcoming.whenAt)}?`,
        `${formatWhen(upcoming.whenAt)} ${upcoming.type === "PT" ? "పీటీ" : "విజిట్"} రద్దు చేయాలా?`,
      ),
      pending: { type: "cancel_appointment", id: upcoming.id },
      links,
    };
  }

  if (/book|appointment|slot|visit|pt|trainer|బుక్|అపాయింట్|రండి|ట్రైనర్|సందర్శ/i.test(text)) {
    const slot = parseSlot(text);
    const appointmentType = /pt|trainer|personal|పీటీ|ట్రైనర్/i.test(text) ? "PT" : "VISIT";
    if (!slot) {
      return {
        reply: say(
          "Tell me the day and time. For example: tomorrow 6pm, or రేపు సాయంత్రం 6. Visit or PT?",
          "రోజు, సమయం చెప్పండి. ఉదాహరణ: రేపు సాయంత్రం 6. విజిట్ లేదా పీటీ?",
        ),
        pending: null,
        links: [{ href: "/app/appointments", label: say("Booking form", "బుకింగ్ ఫారం") }],
      };
    }
    return {
      reply: say(
        `I will ask the gym for a ${appointmentType === "PT" ? "PT slot" : "visit"} on ${slot.label}. Confirm?`,
        `${slot.label}కు ${appointmentType === "PT" ? "పీటీ" : "విజిట్"} అడగాలా? నిర్ధారించండి.`,
      ),
      pending: { type: "appointment", appointmentType, whenAt: slot.whenAt, note: text.slice(0, 200) },
      links,
    };
  }

  if (/(i have paid|\bi paid\b|\bpaid\b|phonepe|చెల్లించ|యూపీఐ)/i.test(text)) {
    const info = await toolMembership(userId);
    const mentioned = info.plans.find((plan) => text.includes(String(plan.priceInr)) || new RegExp(plan.nameEn.split(" ")[0], "i").test(text));
    if (!mentioned) {
      const list = info.plans.map((plan) => `${plan.nameEn} ₹${plan.priceInr}`).join(", ");
      return {
        reply: say(
          `Which plan did you pay? ${list}. UPI is ${info.upiId}. After you pay, tell me the plan and I will ask the desk to confirm.`,
          `ఏ ప్లాన్ చెల్లించారు? ${info.plans.map((plan) => `${plan.nameTe} ₹${plan.priceInr}`).join(", ")}. యూపీఐ ${info.upiId}. ప్లాన్ చెప్పండి, డెస్క్‌కు పంపుతాను.`,
        ),
        pending: null,
        links: [{ href: "/app/pay", label: say("Pay screen", "చెల్లింపు") }],
      };
    }
    return {
      reply: say(
        `I will tell the desk you paid ₹${mentioned.priceInr} for ${mentioned.nameEn}. They still need to confirm it. Send this claim?`,
        `₹${mentioned.priceInr} ${mentioned.nameTe} చెల్లించినట్టు డెస్క్‌కు చెప్పాలా? వాళ్లు నిర్ధారించాలి.`,
      ),
      pending: { type: "payment", planId: mentioned.id },
      links,
    };
  }

  if (/kitchen|food|eat|protein|meal|ఆహారం|తిన|ప్రోటీన్|కిచెన్|దోశ|చికెన్|ఓట్స్/i.test(text)) {
    const user = await loadMember(userId);
    const target = proteinTarget(user?.goal ?? "HEALTH", user?.weightKg ?? null);
    const hit = MENU.find((item) => text.toLowerCase().includes(item.nameEn.toLowerCase().split(" ")[0]) || text.includes(item.nameTe.split(" ")[0]));
    const bowl = hit ?? MENU.find((item) => item.id === "chicken-bowl");
    const protein = bowl?.protein
      ? say(
          ` ${bowl.nameEn} lists about ${bowl.protein.min}${bowl.protein.max !== bowl.protein.min ? "–" + bowl.protein.max : ""} g ${bowl.protein.perEn}.`,
          ` ${bowl.nameTe}లో సుమారు ${bowl.protein.min}${bowl.protein.max !== bowl.protein.min ? "–" + bowl.protein.max : ""} గ్రా ${bowl.protein.perTe}.`,
        )
      : "";
    const goalLine = target
      ? say(
          `A general guide for your goal is about ${target.grams} g of protein today. Not medical advice.`,
          `మీ లక్ష్యానికి ఈ రోజు సుమారు ${target.grams} గ్రా ప్రోటీన్ ఒక సాధారణ లెక్క. ఇది వైద్య సలహా కాదు.`,
        )
      : say("Add your weight in profile for a protein guide.", "ప్రోటీన్ లెక్కకు ప్రొఫైల్‌లో బరువు పెట్టండి.");
    if (/order|ఆర్డర్|పంపు/i.test(text) && bowl) {
      const forDate = /today|ఈరోజు/i.test(text) ? shiftDate(0) : shiftDate(1);
      return {
        reply: say(
          `${goalLine}${protein} Order 1 × ${bowl.nameEn} for ${forDate}? 10% off if it is for tomorrow or later. ₹50 off the first order.`,
          `${goalLine}${protein} ${forDate}కు 1 × ${bowl.nameTe} ఆర్డర్ చేయాలా? రేపు లేదా తర్వాతైతే 10% తగ్గింపు. మొదటి ఆర్డర్‌కు ₹50 తగ్గింపు.`,
        ),
        pending: {
          type: "kitchen",
          lines: [{ id: bowl.id, qty: 1 }],
          fulfillment: /deliver|ఇంటికి|డెలివరీ/i.test(text) ? "DELIVERY" : "TAKEAWAY",
          forDate,
          address: "",
          wantSample: /sample|శాంపిల్/i.test(text),
          note: "",
        },
        links: [{ href: "/kitchen", label: say("Full menu", "పూర్తి మెనూ") }],
      };
    }
    return {
      reply: say(
        `${goalLine}${protein} Sharvai Kitchen is grill and tandoori, high protein, at NCR Nagar. Door delivery and takeaway. Phone ${KITCHEN.phones[0].display}.`,
        `${goalLine}${protein} షార్వాయ్ కిచెన్ గ్రిల్, తందూరి, హై ప్రోటీన్. ${KITCHEN.areaTe}. డోర్ డెలివరీ, టేక్‌అవే. ఫోన్ ${KITCHEN.phones[0].display}.`,
      ),
      pending: null,
      links: [{ href: "/kitchen", label: say("Open kitchen", "కిచెన్ తెరవండి") }],
    };
  }

  if (/plan|workout|today|వ్యాయామ|ప్లాన్|ఈరోజు ఏమి/i.test(text) && /make|build|generat|personal|కొత్త|తయారు|నాకు/i.test(text)) {
    const made = await toolGenerate(userId);
    return {
      reply: made
        ? say(`${made.nameEn}. ${made.summaryEn}`, `${made.nameTe}. ${made.summaryTe}`)
        : say("I could not build a plan.", "ప్లాన్ తయారు కాలేదు."),
      pending: null,
      links: made ? [{ href: `/app/workouts/${made.id}`, label: say("Open the week", "వారం తెరవండి") }] : [],
    };
  }

  if (/workout|today|exercise|వ్యాయామ|ఈరోజు/i.test(text)) {
    const plan = await toolPlan(userId);
    if (!plan?.today) {
      return {
        reply: say("You don't have a week yet. Say “make my plan”.", "ఇంకా వారం ప్లాన్ లేదు. “ప్లాన్ చేయి” అనండి."),
        pending: null,
        links: [{ href: "/app/workouts", label: say("Workouts", "వ్యాయామాలు") }],
      };
    }
    const lines = plan.today.exercises.map((exercise) => `${exercise.nameEn} ${exercise.sets}×${exercise.reps}`).join("\n");
    const linesTe = plan.today.exercises.map((exercise) => `${exercise.nameTe} ${exercise.sets}×${exercise.reps}`).join("\n");
    return {
      reply: say(`${plan.today.nameEn}\n${lines}`, `${plan.today.nameTe}\n${linesTe}`),
      pending: null,
      links: [{ href: plan.href, label: say("Full plan", "పూర్తి ప్లాన్") }],
    };
  }

  if (/machine|equipment|పరికర|మెషిన్|ఏది/i.test(text)) {
    const words = text.replace(/[?]/g, " ").split(/\s+/).filter((word) => word.length > 3);
    const found = await toolEquipment(words.slice(-2).join(" ") || text);
    if (!found.length) {
      return { reply: say("I could not match that machine. Open the equipment list.", "ఆ పరికరం దొరకలేదు. పరికరాల జాబితా తెరవండి."), pending: null, links: [{ href: "/equipment", label: say("Equipment", "పరికరాలు") }] };
    }
    const first = found[0];
    return {
      reply: say(
        `${first.nameEn}. Trains ${first.musclesEn}. ${first.cuesEn}`,
        `${first.nameTe}. ${first.musclesTe}. ${first.cuesTe}`,
      ),
      pending: null,
      links: found.slice(0, 3).map((item) => ({ href: item.href, label: te ? item.nameTe : item.nameEn })),
    };
  }

  if (/fee|due|price|membership|trial|ధర|ఫీజు|సభ్యత్వ|ట్రయల్/i.test(text)) {
    const info = await toolMembership(userId);
    const status = info.membership;
    const plans = info.plans.map((plan) => `${te ? plan.nameTe : plan.nameEn} ₹${plan.priceInr}`).join(" · ");
    const state = !status
      ? say("No membership on file.", "సభ్యత్వం కనిపించలేదు.")
      : say(
          `Status ${status.status}${status.plan ? `, ${status.plan}` : ""}${status.endDate ? `, until ${formatWhen(status.endDate)}` : ""}${status.trialEndsAt && status.status === "TRIAL" ? `, trial until ${formatWhen(status.trialEndsAt)}` : ""}.`,
          `స్థితి ${status.status}${status.plan ? `, ${status.plan}` : ""}${status.endDate ? `, ${formatWhen(status.endDate)} వరకు` : ""}${status.trialEndsAt && status.status === "TRIAL" ? `, ట్రయల్ ${formatWhen(status.trialEndsAt)} వరకు` : ""}.`,
        );
    const pending = info.pendingPayments.length
      ? say(` Pending confirmation: ₹${info.pendingPayments.reduce((sum, row) => sum + row.amountInr, 0)}.`, ` నిర్ధారణ కోసం ₹${info.pendingPayments.reduce((sum, row) => sum + row.amountInr, 0)}.`)
      : "";
    return {
      reply: `${state}${pending} ${plans}. UPI ${info.upiId}.`,
      pending: null,
      links: [{ href: "/plans", label: say("Plans", "ప్లాన్లు") }],
    };
  }

  if (/hour|open|where|location|address|owner|phone|గంట|ఎక్కడ|ఫోన్|ప్రసన్న/i.test(text) || /faq|what to bring|ఏమి తీసుకు/i.test(text)) {
    const info = await toolGymInfo();
    return {
      reply: say(
        `${info.name}, ${info.locationEn}. Owner ${info.owner}. Hours: ${info.hoursEn}. Phone ${info.phone}. ${info.faqsEn[0]}`,
        `${info.name}, ${info.locationTe}. యజమాని ${info.owner}. గంటలు: ${info.hoursTe}. ఫోన్ ${info.phone}. ${info.faqsTe[0]}`,
      ),
      pending: null,
      links: [
        { href: "/about", label: say("About", "మా గురించి") },
        { href: waLink(`91${info.phone}`, "Hello La Gym"), label: "WhatsApp" },
      ],
    };
  }

  if (/whatsapp|call|staff|మాట్లాడ|కాల్/i.test(text)) {
    const info = await toolGymInfo();
    return {
      reply: say(
        `Prasanna Kumar is on ${info.phone}. I can open WhatsApp with a hello ready to send.`,
        `ప్రసన్న కుమార్ ఫోన్ ${info.phone}. WhatsApp తెరిచి హలో పంపొచ్చు.`,
      ),
      pending: null,
      links: [{ href: waLink(`91${info.phone}`, say("Hello, I am a La Gym member.", "నమస్కారం, నేను లా జిమ్ సభ్యుడిని.")), label: "WhatsApp" }],
    };
  }

  if (/profile|weight|height|goal|బరువు|ఎత్తు|లక్ష్యం/i.test(text)) {
    const profile = await toolProfile(userId);
    return {
      reply: say(
        `${profile.name}. ${profile.goal} · ${profile.level}. ${profile.heightCm ?? "—"} cm, ${profile.weightKg ?? "—"} kg. ${profile.motto || ""}`,
        `${profile.name}. ${profile.goal} · ${profile.level}. ${profile.heightCm ?? "—"} సెం.మీ., ${profile.weightKg ?? "—"} కిలోలు. ${profile.motto || ""}`,
      ),
      pending: null,
      links: [{ href: "/app/profile", label: say("Edit profile", "ప్రొఫైల్ మార్చు") }],
    };
  }

  if (/^(hi|hello|hey|నమస్కారం|హాయ్)\b/i.test(text.trim()) || text.trim().length < 2) {
    const profile = await toolProfile(userId);
    return {
      reply: say(
        `Hello ${profile.name}. I can show today's workout, log a set (“bench 3x10 at 40kg”), check your fees, book a visit, or point you to Sharvai Kitchen.`,
        `నమస్కారం ${profile.name}. ఈ రోజు వ్యాయామం, సెట్ నమోదు (“బెంచ్ 3x10 40kg”), ఫీజు, విజిట్ బుక్, షార్వాయ్ కిచెన్ — ఏది కావాలంటే అడగండి.`,
      ),
      pending: null,
      links: [
        { href: "/app/workouts", label: say("Workouts", "వ్యాయామం") },
        { href: "/kitchen", label: say("Kitchen", "కిచెన్") },
      ],
    };
  }

  if (yes(text)) {
    return {
      reply: say("Tap Confirm under my last question, or tell me again what you want.", "నా చివరి ప్రశ్న కింద నిర్ధారించండి నొక్కండి, లేదా మళ్లీ చెప్పండి."),
      pending: null,
      links: [],
    };
  }

  const info = await toolGymInfo();
  return {
    reply: say(
      `I can help with today's workout, logging sets, fees (${info.plans.map((plan) => "₹" + plan.priceInr).join(", ")}), a visit, the machines, or Sharvai Kitchen. What do you need?`,
      `ఈ రోజు వ్యాయామం, సెట్లు, ఫీజులు (${info.plans.map((plan) => "₹" + plan.priceInr).join(", ")}), విజిట్, మెషిన్లు, షార్వాయ్ కిచెన్. ఏమి కావాలి?`,
    ),
    pending: null,
    links: [],
  };
}

import { prisma } from "../db";
import type { Lang } from "../gym";
import { GYM } from "../gym";
import { fallbackCoach, type CoachReply } from "./fallback";
import {
  executePending,
  toolEquipment,
  toolGenerate,
  toolGymInfo,
  toolLog,
  toolMembership,
  toolPlan,
  toolProfile,
  type Pending,
} from "./tools";

type ChatMessage = { role: "user" | "assistant"; content: string };

const TOOL_DEFS = [
  { name: "get_profile", description: "Signed-in member profile: age, height, weight, goal, level, injuries, motto." },
  { name: "get_membership", description: "Membership, trial, dues, pending payments, and the four real plan prices." },
  { name: "list_equipment", description: "Search this gym's real machines. Optional query.", params: { query: { type: "string" } } },
  { name: "get_workout_plan", description: "The member's week and today's session, using only this gym's equipment." },
  { name: "generate_workout_plan", description: "Build and save a personal week from height, weight, goal, level, injuries and this gym's machines." },
  { name: "log_workout", description: "Save a set the member already stated, like bench 3x10 at 40kg. Pass the original sentence.", params: { text: { type: "string" } } },
  { name: "preview_appointment", description: "Do NOT book. Prepare a visit or PT request for the member to confirm.", params: { appointmentType: { type: "string", enum: ["VISIT", "PT"] }, whenAt: { type: "string", description: "ISO time" }, note: { type: "string" } } },
  { name: "preview_cancel", description: "Do NOT cancel. Ask the member to confirm cancelling this appointment id.", params: { id: { type: "string" } } },
  { name: "preview_payment", description: "Do NOT mark paid. Prepare a PhonePe payment claim for the desk to confirm.", params: { planId: { type: "string" } } },
  { name: "get_gym_info", description: "Hours, location, owner, phone, FAQs, plans. No class timetable." },
  { name: "get_nutrition", description: "Calorie and protein targets, food preference, restrictions, budget, and the latest diet plan." },
  { name: "get_kitchen", description: "Sharvai Kitchen menu names and prices. Ordering still needs member confirmation." },
  { name: "list_equipment_all", description: "Same as list_equipment with an empty query." },
];

function openaiTools() {
  return TOOL_DEFS.map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description,
      parameters: {
        type: "object",
        properties: tool.params ?? {},
        additionalProperties: false,
      },
    },
  }));
}

async function runTool(userId: string, name: string, args: Record<string, string>): Promise<{ data: unknown; pending: Pending | null }> {
  if (name === "get_profile") return { data: await toolProfile(userId), pending: null };
  if (name === "get_membership") return { data: await toolMembership(userId), pending: null };
  if (name === "list_equipment" || name === "list_equipment_all") return { data: await toolEquipment(args.query), pending: null };
  if (name === "get_workout_plan") return { data: await toolPlan(userId), pending: null };
  if (name === "generate_workout_plan") return { data: await toolGenerate(userId), pending: null };
  if (name === "log_workout") return { data: await toolLog(userId, args.text || ""), pending: null };
  if (name === "get_gym_info") return { data: await toolGymInfo(), pending: null };
  if (name === "get_nutrition") {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const latest = await prisma.dietPlan.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } });
    return { data: { foodPref: user?.foodPref, restrictions: user?.restrictions, budgetInr: user?.budgetInr, dietPlan: latest?.body ?? null }, pending: null };
  }
  if (name === "get_kitchen") {
    const { MENU } = await import("../kitchen");
    return { data: MENU.map((item) => ({ name: item.nameEn, priceInr: item.priceInr })), pending: null };
  }
  if (name === "preview_appointment") {
    const appointmentType = args.appointmentType === "PT" ? "PT" : "VISIT";
    const pending: Pending = { type: "appointment", appointmentType, whenAt: args.whenAt, note: args.note || "" };
    return { data: { needsConfirmation: true, summary: pending }, pending };
  }
  if (name === "preview_cancel") {
    const pending: Pending = { type: "cancel_appointment", id: args.id };
    return { data: { needsConfirmation: true }, pending };
  }
  if (name === "preview_payment") {
    const pending: Pending = { type: "payment", planId: args.planId };
    return { data: { needsConfirmation: true }, pending };
  }
  return { data: { error: "unknown tool" }, pending: null };
}

function systemPrompt(lang: Lang) {
  return `You are the La Gym coach in a small town in Telangana. Gym: La Gym, beside Extramart and Gopal Reddy Statue. Owner Prasanna Kumar, phone 8374833118. Plans: ₹1000/1 month, ₹2500/3 months, ₹5000/6 months, ₹10000/1 year. New members get ${GYM.trialDays} free days. UPI ${GYM.upiId}, payee La Gym. Sharvai Kitchen (not the gym counter) does high-protein grill and tandoori, phones 8639201994 and 9791126145. There are no group-class times.
Reply in the language the member used: English, Telugu, or a natural mix. Short sentences. Large ideas, simple words.
Use tools for this member's data, machines, plans and hours. Never invent equipment, prices or medical facts.
Never diagnose. If they mention pain or injury, tell them to see a doctor and offer safer machine choices.
Booking, cancelling and payment claims must use the preview tools and then wait. Do not tell them it is already booked or paid.
Logging a clearly stated set is allowed with log_workout.
Do not claim food cures disease.
The app's language toggle is currently ${lang}.
Return JSON only, with this shape: {"reply":"short answer","cards":[{"kind":"plan|sets|meal|macros|safety","title":"...","lines":["..."]}]}.
Use cards for a workout plan, sets and reps, meals, macros, and a safety note. If there is nothing to card, use an empty cards array.`;
}

function qwenBase() {
  const raw = (process.env.QWEN_BASE_URL || "").replace(/\/$/, "");
  if (!raw) return "";
  if (raw.endsWith("/v1")) return raw;
  return `${raw}/v1`;
}

function parseCoachJson(raw: string, pending: Pending | null): CoachReply {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      const parsed = JSON.parse(raw.slice(start, end + 1)) as { reply?: string; cards?: CoachReply["cards"] };
      if (parsed.reply) return { reply: parsed.reply, pending, links: [], cards: parsed.cards ?? [] };
    } catch {
      // Fall through to the plain reply.
    }
  }
  return { reply: raw, pending, links: [], cards: [] };
}

export async function runCoach(input: {
  userId: string;
  messages: ChatMessage[];
  lang: Lang;
  confirm?: Pending | null;
}): Promise<CoachReply> {
  const latest = [...input.messages].reverse().find((message) => message.role === "user")?.content ?? "";
  if (/diagnos|medicine|medication|dose|prescribe|chest pain|fracture/i.test(latest)) {
    return {
      reply: input.lang === "te"
        ? "నేను వ్యాధిని నిర్ధారించను, మందులు చెప్పను. నొప్పి లేదా గాయం ఉంటే డాక్టర్‌ను కలవండి. జిమ్‌లో సురక్షితమైన మెషిన్ ఎంపికలో సహాయం చేస్తాను."
        : "I cannot diagnose or recommend medicine. If you have pain or an injury, see a doctor. I can help you choose a safer machine once you are cleared to train.",
      pending: null,
      links: [],
    };
  }
  if (input.confirm) {
    const result = await executePending(input.userId, input.confirm);
    if (input.confirm.type === "appointment" && "ok" in result && result.ok && "whatsapp" in result) {
      return {
        reply: input.lang === "te"
          ? `అభ్యర్థన వెళ్లింది. ${"when" in result ? result.when : ""} డెస్క్ అంగీకరిస్తే ఇక్కడ కనిపిస్తుంది. WhatsApp కూడా తెరవొచ్చు.`
          : `Request sent${"when" in result && result.when ? ` for ${result.when}` : ""}. It shows here when the desk accepts. You can also send WhatsApp.`,
        pending: null,
        links: "whatsapp" in result && result.whatsapp ? [{ href: result.whatsapp, label: "WhatsApp" }, { href: "/app/appointments", label: input.lang === "te" ? "స్థితి" : "Status" }] : [],
      };
    }
    if (input.confirm.type === "payment" && "ok" in result && result.ok && "amountInr" in result) {
      return {
        reply: input.lang === "te"
          ? `₹${result.amountInr} నిర్ధారణ కోసం డెస్క్‌కు పంపాం. చెల్లింపు అయ్యే వరకు ప్లాన్ యాక్టివ్ కాదు.`
          : `₹${result.amountInr} is waiting for the desk. The plan starts when they confirm.`,
        pending: null,
        links: [{ href: "/app/pay", label: input.lang === "te" ? "చెల్లింపు" : "Pay" }],
      };
    }
    if (input.confirm.type === "cancel_appointment" && "ok" in result && result.ok) {
      return {
        reply: input.lang === "te" ? "బుకింగ్ రద్దు అయింది." : "Booking cancelled.",
        pending: null,
        links: [],
      };
    }
    if (input.confirm.type === "kitchen" && "ok" in result && result.ok && "whatsapp" in result) {
      return {
        reply: input.lang === "te"
          ? `ఆర్డర్ షార్వాయ్‌కు వెళ్లింది. మొత్తం ₹${"total" in result ? result.total : ""}. WhatsApp తెరిచి అదే సందేశం పంపండి. డబ్బులు చేతికి అందాకే, క్యాష్ లేదా ఫోన్‌పే.`
          : `Order is with Sharvai. Total ₹${"total" in result ? result.total : ""}. Open WhatsApp to send it. Pay cash or PhonePe when it arrives.`,
        pending: null,
        links: [{ href: result.whatsapp, label: "WhatsApp" }],
      };
    }
    return fallbackCoach(input.userId, latest, input.lang);
  }

  const key = process.env.QWEN_API_KEY;
  const base = qwenBase();
  if (!key || !base) return fallbackCoach(input.userId, latest, input.lang);

  try {
    return await llmLoop(input.userId, input.messages, input.lang, base, key);
  } catch {
    return fallbackCoach(input.userId, latest, input.lang);
  }
}

async function llmLoop(userId: string, messages: ChatMessage[], lang: Lang, base: string, key: string): Promise<CoachReply> {
  const model = process.env.QWEN_MODEL || "qwen2.5:7b";
  const thread: Array<Record<string, unknown>> = [
    { role: "system", content: systemPrompt(lang) },
    ...messages.slice(-12).map((message) => ({ role: message.role, content: message.content })),
  ];
  let pending: Pending | null = null;
  for (let step = 0; step < 4; step += 1) {
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature: 0.3, messages: thread, tools: openaiTools() }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`qwen ${response.status}`);
    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null; tool_calls?: Array<{ id: string; function: { name: string; arguments: string } }> } }>;
    };
    const message = body.choices?.[0]?.message;
    if (!message) throw new Error("empty");
    const calls = message.tool_calls ?? [];
    if (!calls.length) {
      const reply = (message.content || "").trim();
      if (!reply) throw new Error("blank");
      return parseCoachJson(reply, pending);
    }
    thread.push({ role: "assistant", content: message.content || "", tool_calls: calls });
    for (const call of calls) {
      let args: Record<string, string> = {};
      try {
        args = JSON.parse(call.function.arguments || "{}");
      } catch {
        args = {};
      }
      const result = await runTool(userId, call.function.name, args);
      if (result.pending) pending = result.pending;
      thread.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(result.data).slice(0, 6000) });
    }
    if (pending) break;
  }
  if (pending) {
    const ask = lang === "te"
      ? "ఇది నిర్ధారిస్తే కింద ఉన్న బటన్ నొక్కండి. అప్పుడే నమోదు అవుతుంది."
      : "Tap Confirm below and I will save it. Nothing is booked or claimed until you do.";
    return { reply: ask, pending, links: [] };
  }
  throw new Error("no reply");
}

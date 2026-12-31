import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { runCoach } from "@/lib/coach/agent";
import type { Pending } from "@/lib/coach/tools";
import { canTrain, membershipAccess } from "@/lib/gym";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { aiDailyLimit, tierOf } from "@/lib/tiers";
import { kolkataParts } from "@/lib/gym";

const pendingSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("appointment"),
    appointmentType: z.enum(["VISIT", "PT"]),
    whenAt: z.string(),
    note: z.string(),
  }),
  z.object({ type: z.literal("cancel_appointment"), id: z.string() }),
  z.object({ type: z.literal("payment"), planId: z.string() }),
  z.object({
    type: z.literal("kitchen"),
    lines: z.array(z.object({ id: z.string(), qty: z.number() })).max(20),
    fulfillment: z.enum(["DELIVERY", "TAKEAWAY"]),
    forDate: z.string(),
    address: z.string(),
    wantSample: z.boolean(),
    note: z.string(),
  }),
]);

const bodySchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).min(1).max(30),
  lang: z.enum(["en", "te"]).default("en"),
  confirm: pendingSchema.nullable().optional(),
});

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!rateLimit(`coach:${user.id}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many coach messages. Wait a few minutes." }, { status: 429 });
  }
  const aiEnabled = (await prisma.setting.findUnique({ where: { key: "aiEnabled" } }))?.value !== "0";
  if (!aiEnabled) return NextResponse.json({ reply: "The coach is switched off by the gym.", pending: null, links: [] });
  const tier = tierOf(user.membership, user.role);
  const day = kolkataParts().date;
  const usage = await prisma.aiUsage.upsert({
    where: { userId_day: { userId: user.id, day } },
    update: { count: { increment: 1 } },
    create: { userId: user.id, day, count: 1 },
  });
  const freeLimit = Number((await prisma.setting.findUnique({ where: { key: "aiFreeLimit" } }))?.value || 5);
  const limit = tier === "FREE" ? freeLimit : aiDailyLimit(tier);
  if (usage.count > limit) {
    return NextResponse.json({ reply: `Today's coach limit is ${limit} questions for your plan.`, pending: null, links: [{ href: "/plans", label: "Plans" }] });
  }
  const access = membershipAccess(user.membership, user.role);
  if (!canTrain(access)) {
    return NextResponse.json({
      reply: access === "frozen"
        ? "Your membership is paused. WhatsApp the gym and they will open it."
        : "Your 10-day trial is over. Pick a plan and the desk will confirm the payment. Then I can coach again.",
      pending: null,
      links: [{ href: "/plans", label: "Plans" }],
    });
  }
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Send a short message." }, { status: 400 });
  const result = await runCoach({
    userId: user.id,
    messages: parsed.data.messages,
    lang: parsed.data.lang,
    confirm: (parsed.data.confirm ?? null) as Pending | null,
  });
  const latest = [...parsed.data.messages].reverse().find((message) => message.role === "user")?.content ?? "";
  const { cardsFor } = await import("@/lib/coach/cards");
  const cards = result.cards?.length ? result.cards : await cardsFor(user.id, latest);
  if (latest.trim().length >= 8) {
    await prisma.aiMemory.create({ data: { userId: user.id, note: latest.trim().slice(0, 240) } });
  }
  return NextResponse.json({ ...result, cards });
}

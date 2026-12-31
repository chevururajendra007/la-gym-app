import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { runCoach } from "@/lib/coach/agent";
import type { Pending } from "@/lib/coach/tools";
import { canTrain, membershipAccess } from "@/lib/gym";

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
  return NextResponse.json(result);
}

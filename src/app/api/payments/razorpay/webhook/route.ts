import { NextResponse } from "next/server";
import { z } from "zod";
import { extendMembership } from "@/lib/coach/tools";
import { prisma } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";

const webhookSchema = z.object({
  event: z.string().optional(),
  payload: z.object({
    payment: z.object({
      entity: z.object({
        id: z.string().optional(),
        order_id: z.string().optional(),
        status: z.string().optional(),
      }).optional(),
    }).optional(),
  }).optional(),
});

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }
  const parsed = webhookSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) return NextResponse.json({ error: "Invalid webhook body." }, { status: 400 });
  const event = parsed.data;
  const entity = event.payload?.payment?.entity;
  if (event.event !== "payment.captured" || !entity?.order_id || !entity.id || entity.status !== "captured") {
    return NextResponse.json({ ok: true, ignored: true });
  }
  const payment = await prisma.payment.findFirst({ where: { razorpayOrderId: entity.order_id } });
  if (!payment) return NextResponse.json({ ok: true, missing: true });
  if (payment.status === "CONFIRMED") return NextResponse.json({ ok: true, already: true });
  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: "CONFIRMED", confirmedAt: new Date(), razorpayPaymentId: entity.id },
  });
  if (payment.planId) await extendMembership(payment.userId, payment.planId);
  return NextResponse.json({ ok: true });
}

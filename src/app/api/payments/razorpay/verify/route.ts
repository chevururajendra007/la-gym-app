import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { extendMembership } from "@/lib/coach/tools";
import { prisma } from "@/lib/db";
import { verifyPaymentSignature } from "@/lib/razorpay";

const schema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user || !user.active) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Missing payment fields." }, { status: 400 });
  if (!verifyPaymentSignature(parsed.data.razorpay_order_id, parsed.data.razorpay_payment_id, parsed.data.razorpay_signature)) {
    return NextResponse.json({ error: "Payment signature was not valid." }, { status: 400 });
  }
  const payment = await prisma.payment.findFirst({
    where: { userId: user.id, razorpayOrderId: parsed.data.razorpay_order_id },
  });
  if (!payment) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (payment.status === "CONFIRMED") return NextResponse.json({ ok: true, already: true });
  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: "CONFIRMED", confirmedAt: new Date(), razorpayPaymentId: parsed.data.razorpay_payment_id },
  });
  if (payment.planId) {
    await extendMembership(payment.userId, payment.planId);
    const plan = await prisma.plan.findUnique({ where: { id: payment.planId } });
    if (plan?.tier === "PREMIUM") {
      await prisma.membership.update({ where: { userId: payment.userId }, data: { tier: "PREMIUM" } });
    } else {
      await prisma.membership.update({ where: { userId: payment.userId }, data: { tier: "MONTHLY" } });
    }
  }
  return NextResponse.json({ ok: true });
}

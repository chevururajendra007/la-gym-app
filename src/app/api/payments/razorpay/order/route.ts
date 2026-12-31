import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { razorpayReady } from "@/lib/razorpay";

const schema = z.object({ planId: z.string().min(1) });

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user || !user.active) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!razorpayReady()) return NextResponse.json({ error: "Razorpay is not configured." }, { status: 503 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a plan." }, { status: 400 });
  const plan = await prisma.plan.findUnique({ where: { id: parsed.data.planId } });
  if (!plan || !plan.active) return NextResponse.json({ error: "Plan not found." }, { status: 404 });

  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: plan.priceInr * 100, currency: "INR", receipt: `${user.id.slice(0, 12)}-${Date.now()}` }),
  });
  if (!response.ok) return NextResponse.json({ error: "Could not create the Razorpay order." }, { status: 502 });
  const order = (await response.json()) as { id: string };
  const payment = await prisma.payment.create({
    data: {
      userId: user.id,
      planId: plan.id,
      amountInr: plan.priceInr,
      method: "RAZORPAY",
      status: "PENDING",
      razorpayOrderId: order.id,
      note: "Razorpay order created. Not paid until verified.",
    },
  });
  return NextResponse.json({ orderId: order.id, amount: plan.priceInr * 100, keyId: process.env.RAZORPAY_KEY_ID, paymentId: payment.id });
}

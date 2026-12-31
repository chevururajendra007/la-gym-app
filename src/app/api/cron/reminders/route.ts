import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

function daysUntil(date: Date) {
  return Math.ceil((date.getTime() - Date.now()) / 86400000);
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const memberships = await prisma.membership.findMany({
    where: { status: { in: ["ACTIVE", "TRIAL"] } },
    include: { user: true },
  });

  let created = 0;
  for (const membership of memberships) {
    const end = membership.status === "TRIAL" ? membership.trialEndsAt : membership.endDate;
    if (!end) continue;
    const left = daysUntil(end);
    const schedule = ((await prisma.setting.findUnique({ where: { key: "reminderDays" } }))?.value || "7,3,1,0,-1")
      .split(",")
      .map((part) => Number(part.trim()))
      .filter((part) => Number.isFinite(part));
    const kind = schedule.includes(left) ? `expiry-${left}` : left < 0 && schedule.includes(-1) ? "expiry-after" : "";
    if (!kind) continue;

    const template = (await prisma.setting.findUnique({ where: { key: "reminderTemplate" } }))?.value
      || "Hello {name}, your {plan} ends on {expiry}. Amount due {amount}. Pay by UPI {upiId}.";
    const upiId = (await prisma.setting.findUnique({ where: { key: "upiId" } }))?.value || "8374833118@ybl";
    const plan = membership.planId ? await prisma.plan.findUnique({ where: { id: membership.planId } }) : null;
    const message = template
      .replaceAll("{name}", membership.user.name)
      .replaceAll("{plan}", plan?.nameEn || (membership.status === "TRIAL" ? "trial" : "membership"))
      .replaceAll("{expiry}", end.toISOString().slice(0, 10))
      .replaceAll("{amount}", plan ? `₹${plan.priceInr}` : "₹0")
      .replaceAll("{upiId}", upiId);

    const channels = ["in-app"];
    if (process.env.RESEND_API_KEY) channels.push("email");
    if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) channels.push("whatsapp");

    for (const channel of channels) {
      try {
        await prisma.reminderLog.create({
          data: { userId: membership.userId, kind, channel, status: channel === "in-app" ? "sent" : "queued" },
        });
      } catch {
        continue;
      }
      if (channel === "email" && membership.user.email && process.env.RESEND_API_KEY) {
        const sent = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: "La Gym <reminders@lagym.in>",
            to: [membership.user.email],
            subject: "La Gym membership reminder",
            text: message,
          }),
        });
        await prisma.reminderLog.updateMany({
          where: { userId: membership.userId, kind, channel },
          data: { status: sent.ok ? "sent" : "failed", detail: String(sent.status) },
        });
      }
      if (channel === "whatsapp" && process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
        const sent = await fetch(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
          method: "POST",
          headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: `91${membership.user.phone}`,
            type: "text",
            text: { body: message },
          }),
        });
        await prisma.reminderLog.updateMany({
          where: { userId: membership.userId, kind, channel },
          data: { status: sent.ok ? "sent" : "failed", detail: String(sent.status) },
        });
      }
      if (channel === "in-app") {
        await prisma.notification.create({
          data: {
            type: "MEMBERSHIP",
            titleEn: "Membership reminder",
            titleTe: "సభ్యత్వ రిమైండర్",
            bodyEn: message,
            bodyTe: message,
            href: "/app/pay",
          },
        });
        created += 1;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    created,
    email: process.env.RESEND_API_KEY ? "configured" : "not configured",
    whatsapp: process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID ? "configured" : "not configured",
  });
}

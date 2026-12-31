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
    const kind = left === 7 ? "expiry-7" : left === 3 ? "expiry-3" : left === 1 ? "expiry-1" : left === 0 ? "expiry-0" : left < 0 ? "expiry-after" : "";
    if (!kind) continue;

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
      if (channel === "in-app") {
        await prisma.notification.create({
          data: {
            type: "MEMBERSHIP",
            titleEn: "Membership reminder",
            titleTe: "సభ్యత్వ రిమైండర్",
            bodyEn: `${membership.user.name}: ${kind}`,
            bodyTe: `${membership.user.name}: ${kind}`,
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

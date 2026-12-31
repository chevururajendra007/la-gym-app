import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isAdminRole } from "@/lib/roles";

function csv(body: string, filename: string) {
  return new NextResponse(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename=${filename}`,
    },
  });
}

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user || !user.active || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const kind = new URL(request.url).searchParams.get("kind") || "members";
  if (kind === "payments") {
    const payments = await prisma.payment.findMany({ include: { user: true, plan: true }, orderBy: { createdAt: "desc" } });
    const lines = ["name,amount,method,status,plan", ...payments.map((row) => `"${row.user.name}",${row.amountInr},${row.method},${row.status},"${row.plan?.nameEn || ""}"`)];
    return csv(lines.join("\n"), "la-gym-payments.csv");
  }
  if (kind === "attendance") {
    const rows = await prisma.checkIn.findMany({ include: { user: true }, orderBy: { at: "desc" }, take: 2000 });
    const lines = ["name,phone,at", ...rows.map((row) => `"${row.user.name}",${row.user.phone},${row.at.toISOString()}`)];
    return csv(lines.join("\n"), "la-gym-attendance.csv");
  }
  if (kind === "orders") {
    const rows = await prisma.kitchenOrder.findMany({ orderBy: { createdAt: "desc" }, take: 2000 });
    const lines = ["name,phone,total,status", ...rows.map((row) => `"${row.name}",${row.phone},${row.totalInr},${row.status}`)];
    return csv(lines.join("\n"), "la-gym-orders.csv");
  }
  const members = await prisma.user.findMany({
    where: { role: "MEMBER" },
    include: { membership: { include: { plan: true } } },
    orderBy: { name: "asc" },
  });
  const header = "name,phone,email,demo,status,plan,membershipCode";
  const rows = members.map((member) =>
    [member.name, member.phone, member.email || "", member.isDemo ? "yes" : "no", member.membership?.status || "", member.membership?.plan?.nameEn || "", member.membershipCode || ""]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(","),
  );
  return new NextResponse([header, ...rows].join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=la-gym-members.csv",
    },
  });
}

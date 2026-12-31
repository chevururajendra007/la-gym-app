import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isAdminRole } from "@/lib/roles";

export async function GET() {
  const user = await currentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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

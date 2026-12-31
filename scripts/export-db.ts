import { PrismaClient } from "@prisma/client";
import { writeFileSync } from "node:fs";

const prisma = new PrismaClient();

async function main() {
  const payload = {
    exportedAt: new Date().toISOString(),
    users: await prisma.user.findMany({ include: { membership: true } }),
    payments: await prisma.payment.findMany(),
    plans: await prisma.plan.findMany(),
  };
  const safe = JSON.parse(JSON.stringify(payload, (key, value) => (key === "passwordHash" ? undefined : value)));
  writeFileSync("lagym-export.json", JSON.stringify(safe, null, 2));
  console.log("Wrote lagym-export.json without password hashes.");
}

main().finally(() => prisma.$disconnect());

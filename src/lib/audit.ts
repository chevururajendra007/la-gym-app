import { prisma } from "./db";

export async function audit(actorId: string, action: string, detail = "") {
  await prisma.auditLog.create({ data: { actorId, action, detail: detail.slice(0, 500) } });
}

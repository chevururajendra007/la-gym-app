import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { PrismaClient as DemoPrismaClient } from "../../prisma/generated/sqlite";
import { applyDatabaseUrl, runtimeDatabaseUrl } from "./database-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function isDemoStore() {
  return process.env.LAGYM_DEMO === "1" || !runtimeDatabaseUrl();
}

function demoDatabaseUrl() {
  if (process.env.LAGYM_DEMO_BUILD === "1") {
    return `file:${path.join(process.cwd(), "prisma", "demo.db")}`;
  }
  const bundled = path.join(process.cwd(), "prisma", "demo.db");
  const runtime = path.join("/tmp", "lagym-demo.db");
  if (!fs.existsSync(runtime)) {
    if (!fs.existsSync(bundled)) {
      throw new Error("Demo database is missing. Run npm run demo:setup.");
    }
    fs.copyFileSync(bundled, runtime);
  }
  return `file:${runtime}`;
}

function createClient(): PrismaClient {
  const log = process.env.NODE_ENV === "development" ? (["error", "warn"] as const) : (["error"] as const);
  if (!isDemoStore()) {
    applyDatabaseUrl("runtime");
    return new PrismaClient({
      log: [...log],
      datasources: { db: { url: process.env.DATABASE_URL } },
    });
  }
  return new DemoPrismaClient({
    datasources: { db: { url: demoDatabaseUrl() } },
    log: [...log],
  }) as unknown as PrismaClient;
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

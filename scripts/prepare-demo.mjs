import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const schemaPath = path.join(root, "prisma", "schema.prisma");
const sqliteSchemaPath = path.join(root, "prisma", "schema.sqlite.prisma");
const demoDb = path.join(root, "prisma", "demo.db");

const schema = fs.readFileSync(schemaPath, "utf8");
const sqliteSchema = schema
  .replace(
    'provider = "prisma-client-js"',
    'provider = "prisma-client-js"\n  output   = "./generated/sqlite"',
  )
  .replace('provider = "postgresql"', 'provider = "sqlite"')
  .replace('url      = env("DATABASE_URL")', 'url      = "file:./demo.db"');

if (!sqliteSchema.includes('provider = "sqlite"') || !sqliteSchema.includes("./generated/sqlite")) {
  throw new Error("Could not derive the SQLite demo schema from prisma/schema.prisma");
}

fs.writeFileSync(sqliteSchemaPath, sqliteSchema);

const env = { ...process.env };
const run = (command, args, extraEnv = {}) => {
  execFileSync(command, args, { stdio: "inherit", env: { ...env, ...extraEnv }, cwd: root });
};

run("npx", ["prisma", "generate"]);

const migrateUrl = [
  process.env.DATABASE_URL_UNPOOLED,
  process.env.POSTGRES_URL_NON_POOLING,
  process.env.DATABASE_URL,
  process.env.POSTGRES_URL,
  process.env.POSTGRES_PRISMA_URL,
].map((value) => (value || "").trim()).find((value) => value.startsWith("postgres")) || "";

if (migrateUrl) {
  run("npx", ["prisma", "db", "push", "--skip-generate"], { DATABASE_URL: migrateUrl });
  run("npx", ["tsx", "scripts/ensure-live.ts"], { DATABASE_URL: migrateUrl });
}
run("npx", ["prisma", "generate", "--schema", "prisma/schema.sqlite.prisma"]);

for (const file of [demoDb, `${demoDb}-journal`, `${demoDb}-wal`, `${demoDb}-shm`]) {
  fs.rmSync(file, { force: true });
}

run("npx", ["prisma", "db", "push", "--schema", "prisma/schema.sqlite.prisma", "--skip-generate"]);
run("npx", ["tsx", "prisma/seed.ts"], {
  LAGYM_DEMO: "1",
  LAGYM_DEMO_BUILD: "1",
  DATABASE_URL: "",
});

if (!fs.existsSync(demoDb)) {
  throw new Error("Demo database was not created");
}

console.log("Demo database ready at prisma/demo.db");

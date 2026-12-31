const RUNTIME_KEYS = [
  "DATABASE_URL",
  "POSTGRES_PRISMA_URL",
  "POSTGRES_URL",
  "DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING",
] as const;

const MIGRATE_KEYS = [
  "DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING",
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
] as const;

function firstPostgres(keys: readonly string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value && value.startsWith("postgres")) return value;
  }
  return "";
}

export function runtimeDatabaseUrl() {
  return firstPostgres(RUNTIME_KEYS);
}

export function migrateDatabaseUrl() {
  return firstPostgres(MIGRATE_KEYS);
}

export function applyDatabaseUrl(kind: "runtime" | "migrate" = "runtime") {
  const url = kind === "migrate" ? migrateDatabaseUrl() : runtimeDatabaseUrl();
  if (url) process.env.DATABASE_URL = url;
  return url;
}

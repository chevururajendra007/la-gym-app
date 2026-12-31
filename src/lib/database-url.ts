const RUNTIME_KEYS = [
  "DATABASE_URL",
  "LA_GYM_APP_DATABASE_URL",
  "LA_GYM_APP_POSTGRES_PRISMA_URL",
  "POSTGRES_PRISMA_URL",
  "LA_GYM_APP_POSTGRES_URL",
  "POSTGRES_URL",
  "DATABASE_URL_UNPOOLED",
  "LA_GYM_APP_DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING",
  "LA_GYM_APP_POSTGRES_URL_NON_POOLING",
] as const;

const MIGRATE_KEYS = [
  "DATABASE_URL_UNPOOLED",
  "LA_GYM_APP_DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING",
  "LA_GYM_APP_POSTGRES_URL_NON_POOLING",
  "DATABASE_URL",
  "LA_GYM_APP_DATABASE_URL",
  "LA_GYM_APP_POSTGRES_URL",
  "POSTGRES_URL",
  "LA_GYM_APP_POSTGRES_PRISMA_URL",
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
  const runtime = runtimeDatabaseUrl();
  const migrate = migrateDatabaseUrl() || runtime;
  const url = kind === "migrate" ? migrate : runtime || migrate;
  if (url) process.env.DATABASE_URL = url;
  if (migrate) process.env.DATABASE_URL_UNPOOLED = migrate;
  return url;
}

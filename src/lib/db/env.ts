export function getDatabaseUrl(
  env: Record<string, string | undefined> = process.env,
) {
  const value = env.DATABASE_URL?.trim();
  if (!value) {
    throw new Error("DATABASE_URL is required");
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL URL");
  }

  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
    throw new Error("DATABASE_URL must use the PostgreSQL protocol");
  }
  if (url.username === "USERNAME" || url.password === "PASSWORD") {
    throw new Error("DATABASE_URL contains placeholder credentials");
  }

  return value;
}

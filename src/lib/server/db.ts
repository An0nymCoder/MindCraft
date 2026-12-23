import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __mcPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __mcSchemaReady: boolean | undefined;
}

function getConnectionString(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    undefined
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getConnectionString());
}

export function getPool(): Pool {
  const connectionString = getConnectionString();
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL non configurée. Ajoutez une base PostgreSQL (Neon / Supabase / Vercel Postgres) dans vos variables d'environnement."
    );
  }

  if (!global.__mcPgPool) {
    const isLocal =
      connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
    global.__mcPgPool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }
  return global.__mcPgPool;
}

export async function ensureSchema(): Promise<void> {
  if (global.__mcSchemaReady) return;
  const pool = getPool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_workspaces (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  `);

  global.__mcSchemaReady = true;
}

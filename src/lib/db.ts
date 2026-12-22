import { Pool, type PoolClient, type QueryResultRow } from "pg";

const globalForDb = globalThis as unknown as {
  __countryRoadPool?: Pool;
  __countryRoadInit?: Promise<void>;
};

function getPool(): Pool {
  if (globalForDb.__countryRoadPool) return globalForDb.__countryRoadPool;

  const connectionString =
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    process.env.POSTGRES_PRISMA_URL?.trim();

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL belum diatur. Set environment variable DATABASE_URL ke connection string Neon Postgres.",
    );
  }

  const pool = new Pool({
    connectionString,
    // Neon requires SSL; the connection string usually includes sslmode=require,
    // but we keep this as a safe default for hosted environments.
    ssl: connectionString.includes("localhost") || connectionString.includes("127.0.0.1")
      ? false
      : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });

  globalForDb.__countryRoadPool = pool;
  return pool;
}

/** Convert SQLite-style `?` placeholders to Postgres `$1, $2, ...` */
function toPg(sql: string): string {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

function normalizeParams(params: unknown[]): unknown[] {
  return params.map((value) => (value === undefined ? null : value));
}

type Queryable = Pick<Pool, "query"> | Pick<PoolClient, "query">;

async function runQuery<T = Record<string, unknown>>(
  db: Queryable,
  sql: string,
  params: unknown[],
): Promise<T[]> {
  const result = await db.query(toPg(sql), normalizeParams(params));
  return result.rows as T[];
}

export async function queryAll<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T[]> {
  await ensureInitialized();
  return runQuery<T>(getPool(), sql, params);
}

export async function queryOne<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T | undefined> {
  await ensureInitialized();
  const rows = await runQuery<T>(getPool(), sql, params);
  return rows[0];
}

export async function execute(
  sql: string,
  ...params: unknown[]
): Promise<{ changes: number; lastInsertRowid: number | bigint }> {
  await ensureInitialized();
  const result = await getPool().query(toPg(sql), normalizeParams(params));
  return { changes: result.rowCount ?? 0, lastInsertRowid: 0 };
}

/**
 * Jalankan transaksi. Callback menerima `tx` yang memiliki queryAll/queryOne/execute
 * yang terikat ke koneksi transaksi yang sama.
 */
export type Tx = {
  queryAll<T>(sql: string, ...params: unknown[]): Promise<T[]>;
  queryOne<T>(sql: string, ...params: unknown[]): Promise<T | undefined>;
  execute(sql: string, ...params: unknown[]): Promise<{ changes: number; lastInsertRowid: number | bigint }>;
};

export async function withTransaction<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  await ensureInitialized();
  const client = await getPool().connect();
  const tx: Tx = {
    async queryAll<R>(sql: string, ...params: unknown[]) {
      return runQuery<R>(client, sql, params);
    },
    async queryOne<R>(sql: string, ...params: unknown[]) {
      const rows = await runQuery<R>(client, sql, params);
      return rows[0];
    },
    async execute(sql: string, ...params: unknown[]) {
      const result = await client.query(toPg(sql), normalizeParams(params));
      return { changes: result.rowCount ?? 0, lastInsertRowid: 0 };
    },
  };

  try {
    await client.query("BEGIN");
    const result = await fn(tx);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// --- Schema & seed (idempotent) ---

import { SCHEMA_SQL } from "./schema";
import { seedDatabase } from "./seed";

async function initialize(): Promise<void> {
  const pool = getPool();
  // Run schema statements one by one (safer across poolers).
  const statements = SCHEMA_SQL
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  for (const stmt of statements) {
    await pool.query(stmt);
  }
  // Lightweight migration for older DBs (same as before)
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT");
  await pool.query(
    "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users (LOWER(username)) WHERE username IS NOT NULL",
  );
  await seedDatabase();
}

export async function ensureInitialized(): Promise<void> {
  if (!globalForDb.__countryRoadInit) {
    globalForDb.__countryRoadInit = initialize().catch((err) => {
      // allow retry on next call if init failed (e.g. DB not ready yet)
      globalForDb.__countryRoadInit = undefined;
      throw err;
    });
  }
  return globalForDb.__countryRoadInit;
}

/** For cases that need raw pool access (e.g. health checks). */
export function getDbPool(): Pool {
  return getPool();
}

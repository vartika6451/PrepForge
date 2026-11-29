import { Pool, PoolClient, QueryResult, QueryResultRow } from "pg";

// Create singleton pool for Next.js hot-reloading
declare global {
  // eslint-disable-next-line no-var
  var __prepforge_pg_pool: Pool | undefined;
}

const connectionString = process.env.DATABASE_URL || "postgresql://localhost:5432/prepforge";

function isLocalHost(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}

/**
 * TLS: certificate verification stays ON in production. Hosted Postgres
 * providers (Supabase, Neon, RDS) present publicly trusted certificates; if
 * yours uses a private CA, supply it via DATABASE_CA_CERT instead of disabling
 * verification.
 */
function sslConfig() {
  if (process.env.NODE_ENV !== "production" || isLocalHost(connectionString)) return false;
  const ca = process.env.DATABASE_CA_CERT;
  return ca ? { rejectUnauthorized: true, ca } : { rejectUnauthorized: true };
}

export const pool: Pool =
  global.__prepforge_pg_pool ||
  new Pool({
    connectionString,
    max: Number(process.env.DATABASE_POOL_MAX) || 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: sslConfig()
  });

// Cache in every environment: serverless instances reuse the module scope
// between invocations, and dev hot-reload would otherwise leak pools.
global.__prepforge_pg_pool = pool;

/**
 * Parameterized query helper. Never interpolate user input into `text`;
 * pass it through `params`.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const start = Date.now();
  try {
    const res = await pool.query<T>(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV === "development" && duration > 1000) {
      console.warn(`[Slow Query] ${duration}ms: ${text.slice(0, 80)}`);
    }
    return res;
  } catch (error) {
    // Bound parameters are deliberately NOT logged: they can contain password
    // hashes, reset tokens and personal data.
    const pgError = error as { code?: string; message?: string };
    console.error("[Database Query Error]", {
      code: pgError.code,
      message: pgError.message,
      statement: text.replace(/\s+/g, " ").trim().slice(0, 120),
      paramCount: params?.length ?? 0
    });
    throw error;
  }
}

/** Runs `fn` inside a single transaction on one pooled connection. */
export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export default pool;

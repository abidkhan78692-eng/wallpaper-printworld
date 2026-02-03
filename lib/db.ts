import mysql from "mysql2/promise";

declare global {
  // Prevent TypeScript complaints in dev mode (Hot Reload)
  var _mysqlPool: mysql.Pool | undefined;
}

/**
 * Returns a singleton MySQL pool.
 * Safe for Vercel serverless and avoids re-creation on every request.
 */
export function getDb(): mysql.Pool | null {
  // Never connect during Next.js build
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return null;
  }

  // Only run on the server side
  if (typeof window !== "undefined") return null;

  // Reuse global pool in dev or edge environments
  if (global._mysqlPool) return global._mysqlPool;

  // Validate environment variables
  const required = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
  for (const key of required) {
    if (!process.env[key]) {
      console.error(`⚠️ Missing environment variable: ${key}`);
      return null;
    }
  }

  try {
    const pool = mysql.createPool({
      host: process.env.DB_HOST!,
      user: process.env.DB_USER!,
      password: process.env.DB_PASSWORD!,
      database: process.env.DB_NAME!,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 10000, // 10s
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    });

    global._mysqlPool = pool;
    console.log("✅ Database pool initialized once");
    return pool;
  } catch (err) {
    console.error("❌ Failed to initialize MySQL pool:", err);
    return null;
  }
}

/**
 * Execute a database query with error handling
 */
export async function query<T = unknown>(
  sql: string,
  params?: unknown[]
): Promise<{ success: true; data: T } | { success: false; error: string }> {
  const db = getDb();

  if (!db) {
    return {
      success: false,
      error: "❌ Database connection not available",
    };
  }

  try {
    const [results] = await db.query(sql, params);
    return { success: true, data: results as T };
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error("❌ Query failed:", error.message);
      return { success: false, error: error.message };
    }
    console.error("❌ Query failed:", error);
    return { success: false, error: "Unknown error" };
  }
}

export default getDb();

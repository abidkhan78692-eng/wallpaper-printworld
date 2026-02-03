import { getDb } from "./db";
import { NextResponse } from "next/server";

/**
 * Execute a database query safely.
 */
export async function executeQuery<T = unknown>(
  query: string,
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
    const [results] = await db.query(query, params);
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

/**
 * Create a proper API JSON response.
 */
export function createDatabaseResponse<T>(
  result: { success: true; data: T } | { success: false; error: string }
) {
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 503 });
  }
  return NextResponse.json(result.data);
}

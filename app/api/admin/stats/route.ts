// app/api/admin/stats/route.ts
import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { getDb } from "@/lib/db";

interface CountRow extends RowDataPacket {
  total: number;
}

interface SumRow extends RowDataPacket {
  total_sales: number | null;
}

export async function GET() {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    // ✅ Total counts
    const [userRows] = await pool.query<CountRow[]>(
      "SELECT COUNT(*) AS total FROM users"
    );
    const [productRows] = await pool.query<CountRow[]>(
      "SELECT COUNT(*) AS total FROM products"
    );
    const [orderRows] = await pool.query<CountRow[]>(
      "SELECT COUNT(*) AS total FROM orders"
    );

    // ✅ Total Sales (SUM of total_amount)
    const [salesRows] = await pool.query<SumRow[]>(
      "SELECT SUM(total_amount) AS total_sales FROM orders"
    );

    const users = userRows[0]?.total ?? 0;
    const products = productRows[0]?.total ?? 0;
    const orders = orderRows[0]?.total ?? 0;
    const totalSales = salesRows[0]?.total_sales ?? 0;

    return NextResponse.json({
      users,
      products,
      orders,
      totalSales,
    });
  } catch (error: unknown) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
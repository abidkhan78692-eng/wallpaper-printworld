import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { getDb } from "@/lib/db";

// Row type
interface OrderRow extends RowDataPacket {
  order_id: number;
  user_id: number;
  total_amount: string;
  status: string;
  created_at: string;
  shipping_address: string;
}

export async function GET(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    let query = "SELECT * FROM orders";
    const params: Array<string> = [];

    if (start && end) {
      query += " WHERE created_at BETWEEN ? AND ?";
      params.push(start, end);
    }

    query += " ORDER BY created_at DESC";

    const [rows] = await pool.query<OrderRow[]>(query, params);

    const orders = rows.map((row) => ({
      order_id: row.order_id,
      user_id: row.user_id,
      total_amount: parseFloat(row.total_amount),
      status: row.status,
      created_at: row.created_at,
      shipping_address: JSON.parse(row.shipping_address),
    }));

    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, o) => sum + o.total_amount, 0);

    return NextResponse.json({
      success: true,
      totalOrders,
      totalSales,
      orders,
    });
  } catch (err) {
    console.error("Failed to fetch sales analytics:", err);
    return NextResponse.json(
      { success: false, message: "Failed to fetch sales analytics" },
      { status: 500 }
    );
  }
}
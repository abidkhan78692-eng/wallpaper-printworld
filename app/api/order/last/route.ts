import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";

// ✅ Define types
interface OrderRow extends RowDataPacket {
  order_id: number;
  user_id: number;
  total_amount: string;
  status: string;
  created_at: string;
  shipping_address: string | null;
}

interface OrderItemRow extends RowDataPacket {
  product_id: number;
  quantity: number;
  price: string;
  name: string;
  image_url: string | null;
}

interface ShippingAddress {
  [key: string]: string | number | boolean | null;
}

// Helper to get user ID from /api/auth/me
async function getUserId(req: Request): Promise<number | null> {
  try {
    const cookieHeader = req.headers.get("cookie") || "";
    const authRes = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/me`,
      { headers: { Cookie: cookieHeader } }
    );

    if (!authRes.ok) return null;

    const authData: { success: boolean; user?: { id: number } } = await authRes.json();
    return authData.success && authData.user ? authData.user.id : null;
  } catch (err) {
    console.error("Error fetching user ID:", err);
    return null;
  }
}

// ✅ GET handler
export async function GET(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    // Get last order for user
    const [orders] = await pool.query<OrderRow[]>(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );

    if (orders.length === 0) {
      return NextResponse.json({ success: false, message: "No orders found" });
    }

    const order = orders[0];

    // Get order items with product images
    const [items] = await pool.query<OrderItemRow[]>(
      `SELECT oi.product_id, oi.quantity, oi.price, p.name, pi.image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.product_id
       LEFT JOIN product_images pi
         ON oi.product_id = pi.product_id AND pi.preference = 1
       WHERE oi.order_id = ?`,
      [order.order_id]
    );

    // Parse shipping address if it's JSON
    let shippingAddress: ShippingAddress = {};
    try {
      shippingAddress = order.shipping_address ? JSON.parse(order.shipping_address) : {};
    } catch {
      shippingAddress = {};
    }

    const orderResponse = {
      orderId: order.order_id,
      userId: order.user_id,
      totalAmount: parseFloat(order.total_amount),
      status: order.status,
      createdAt: order.created_at,
      shippingAddress,
      items: items.map((item) => ({
        product_id: item.product_id,
        name: item.name,
        quantity: item.quantity,
        price: parseFloat(item.price),
        image_url: item.image_url || null,
      })),
    };

    return NextResponse.json({ success: true, order: orderResponse });
  } catch (err) {
    console.error("Error fetching last order:", err);
    return NextResponse.json({ success: false, message: "Failed to fetch order" }, { status: 500 });
  }
}
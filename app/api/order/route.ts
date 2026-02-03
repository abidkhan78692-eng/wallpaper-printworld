import { NextResponse } from "next/server";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getDb } from "@/lib/db";

/* ------------------------------------ */
/*               INTERFACES             */
/* ------------------------------------ */

interface OrderRow extends RowDataPacket {
  order_id: number;
  user_id: number;
  total_amount: number;
  status: string;
  shipping_address: string;
  created_at: string;
}

interface OrderItemRow extends RowDataPacket {
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  name: string;
  image_url?: string | null;
  user_input: string | null;
  input_details: string | null;
}

interface CartRow extends RowDataPacket {
  product_id: number;
  quantity: number;
  price: number;
  gst: number;
  name: string;
  user_input: string | null;
  input_details: string | null;
}

interface AuthData {
  success: boolean;
  user?: { id: number };
}

interface OrderItemTransformed {
  product_id: number;
  name: string;
  quantity: number;
  price: number;
  gst: number;
}

/* ------------------------------------ */
/*          HELPER FUNCTIONS            */
/* ------------------------------------ */

async function getUserId(req: Request): Promise<number | null> {
  try {
    const cookieHeader = req.headers.get("cookie");

    const authResponse = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/me`,
      { headers: { Cookie: cookieHeader || "" } }
    );

    if (!authResponse.ok) return null;

    const authData: AuthData = await authResponse.json();
    return authData.success && authData.user ? authData.user.id : null;
  } catch {
    return null;
  }
}

/* ------------------------------------ */
/*                  GET                 */
/* ------------------------------------ */

export async function GET(req: Request) {
  try {
    const pool = getDb();
    if (!pool)
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });

    const userId = await getUserId(req);
    if (!userId)
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });

    const [orders] = await pool.query<OrderRow[]>(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
      [userId]
    );

    if (!orders.length) return NextResponse.json({ success: true, orders: [] });

    const orderIds = orders.map((o) => o.order_id);

    const [items] = await pool.query<OrderItemRow[]>(
      `SELECT 
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.price,
        oi.user_input,
        oi.input_details,
        p.name,
        (
          SELECT image_url 
          FROM product_images 
          WHERE product_id = oi.product_id 
          ORDER BY preference ASC LIMIT 1
        ) AS image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.product_id
      WHERE oi.order_id IN (?)`,
      [orderIds]
    );

    const grouped: Record<number, OrderItemRow[]> = {};
    for (const item of items) {
      if (!grouped[item.order_id]) grouped[item.order_id] = [];
      grouped[item.order_id].push(item);
    }

    const formatted = orders.map((order) => {
      let address = {};
      try {
        address =
          typeof order.shipping_address === "string"
            ? JSON.parse(order.shipping_address)
            : order.shipping_address;
      } catch {
        address = {};
      }

      return {
        ...order,
        shipping_address: address,
        items: grouped[order.order_id] || [],
      };
    });

    return NextResponse.json({ success: true, orders: formatted });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders", error: String(error) },
      { status: 500 }
    );
  }
}

/* ------------------------------------ */
/*                  POST                */
/* ------------------------------------ */

export async function POST(req: Request) {
  try {
    const pool = getDb();
    if (!pool)
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });

    const userId = await getUserId(req);
    if (!userId)
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });

    const body = await req.json();
    const shippingAddress: Record<string, unknown> = body.shippingAddress || {};

    const [cartRows] = await pool.execute<CartRow[]>(
      `SELECT 
        c.product_id,
        c.quantity,
        c.price,
        IFNULL(p.gst, 0) AS gst,
        p.name,
        c.user_input,
        p.input_details
      FROM cart c
      JOIN products p ON c.product_id = p.product_id
      WHERE c.user_id = ?`,
      [userId]
    );

    if (!cartRows.length)
      return NextResponse.json({ success: false, message: "Cart is empty" }, { status: 400 });

    let totalAmount = 0;

    const orderItems: OrderItemTransformed[] = [];
    const finalItems: [number, number, number, string | null, string | null][] = [];

    for (const item of cartRows) {
      const price = Number(item.price);
      const quantity = Number(item.quantity);
      const gst = Number(item.gst);

      if (price <= 0 || quantity <= 0) continue;

      const itemTotal = price * quantity;
      const gstAmount = (itemTotal * gst) / 100;
      const finalPrice = Number((itemTotal + gstAmount).toFixed(2));

      totalAmount += finalPrice;

      orderItems.push({
        product_id: item.product_id,
        name: item.name,
        quantity,
        price: finalPrice,
        gst,
      });

      finalItems.push([
        item.product_id,
        quantity,
        finalPrice,
        item.user_input || null,
        item.input_details || null,
      ]);
    }

    const [orderResult] = await pool.execute<ResultSetHeader>(
      `INSERT INTO orders (user_id, total_amount, status, shipping_address)
       VALUES (?, ?, 'Pending', ?)`,
      [userId, Number(totalAmount.toFixed(2)), JSON.stringify(shippingAddress)]
    );

    const orderId = orderResult.insertId;

    if (finalItems.length > 0) {
      const placeholders = finalItems.map(() => "(?, ?, ?, ?, ?)").join(", ");
      const flat = finalItems.flatMap(([pid, qty, price, input, details]) => [
        orderId,
        pid,
        qty,
        price,
        input,
        details,
      ]);

      await pool.query<ResultSetHeader>(
        `INSERT INTO order_items 
           (order_id, product_id, quantity, price, user_input, input_details)
         VALUES ${placeholders}`,
        flat
      );
    }

    await pool.execute(`DELETE FROM cart WHERE user_id = ?`, [userId]);

    return NextResponse.json({
      success: true,
      order: {
        orderId,
        userId,
        totalAmount: Number(totalAmount.toFixed(2)),
        shippingAddress,
        status: "Pending",
        items: orderItems,
      },
      message: "Order placed successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to place order", error: String(error) },
      { status: 500 }
    );
  }
}

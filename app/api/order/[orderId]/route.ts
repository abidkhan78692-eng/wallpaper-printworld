// app/api/order/[orderId]/route.ts
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { RowDataPacket } from "mysql2";

// Types
interface OrderRow extends RowDataPacket {
  order_id: number;
  user_id: number;
  total_amount: number;
  status: string;
  created_at: string;
  shipping_address: string;
}

interface OrderItemRow extends RowDataPacket {
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  name: string;
  image_url: string | null;
  user_input: string | null;
  input_details: string | null;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const pool = getDb();

    if (!pool) {
      return NextResponse.json(
        { success: false, message: "Database unavailable" },
        { status: 503 }
      );
    }

    // Fetch order
    const [orderRows] = await pool.query<OrderRow[]>(
      "SELECT * FROM orders WHERE order_id = ?",
      [orderId]
    );

    if (!orderRows.length) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    const order = orderRows[0];

    // Fetch items with product details + first image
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
          SELECT pi.image_url 
          FROM product_images pi 
          WHERE pi.product_id = oi.product_id 
          ORDER BY pi.preference ASC
          LIMIT 1
        ) AS image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.product_id
      WHERE oi.order_id = ?`,
      [orderId]
    );

    // Parse shipping address
    let parsedAddress = {};
    try {
      parsedAddress =
        typeof order.shipping_address === "string"
          ? JSON.parse(order.shipping_address)
          : order.shipping_address;
    } catch {
      parsedAddress = {};
    }

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        shipping_address: parsedAddress,
        items,
      },
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

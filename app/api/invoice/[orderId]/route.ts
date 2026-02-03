import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { jsPDF } from "jspdf";
import { RowDataPacket } from "mysql2";

// Define types for your data
interface Order extends RowDataPacket {
  order_id: string;
  created_at: string;
  total_amount: number;
  shipping_address: string;
}

interface OrderItem extends RowDataPacket {
  name: string;
  quantity: number;
  price: number;
}

interface ShippingAddress {
  fullName?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  mobile?: string;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;

  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json(
        { success: false, message: "Database unavailable" },
        { status: 503 }
      );
    }

    const [orders] = await pool.query<Order[]>(
      "SELECT * FROM orders WHERE order_id = ?",
      [orderId]
    );

    if (!orders.length) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    const order = orders[0];
    const [items] = await pool.query<OrderItem[]>(
      "SELECT * FROM order_items WHERE order_id = ?",
      [orderId]
    );

    const address: ShippingAddress = (() => {
      try {
        return JSON.parse(order.shipping_address);
      } catch {
        return {};
      }
    })();

    const doc = new jsPDF({ unit: "pt", format: "a4" });

    // Header
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("PRINT WORLD", 40, 40);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("www.printworldshop.com", 40, 55);
    doc.text("SHIPPING LABEL", 40, 70);

    // Order Info
    doc.setFontSize(12);
    doc.text(`Order No.: ${order.order_id}`, 40, 100);
    doc.text(
      `Order Date: ${new Date(order.created_at).toLocaleDateString()}`,
      300,
      100
    );

    // Ship To
    doc.setFont("helvetica", "bold");
    doc.text("SHIP TO (Customer Details):", 40, 130);
    doc.setFont("helvetica", "normal");
    doc.text(`Name: ${address.fullName || ""}`, 40, 150);
    doc.text(`Address: ${address.address || ""}`, 40, 165);
    doc.text(`City: ${address.city || ""}`, 40, 180);
    doc.text(`State: ${address.state || ""}`, 40, 195);
    doc.text(`Pincode: ${address.pincode || ""}`, 40, 210);
    doc.text(`Mobile: ${address.mobile || ""}`, 40, 225);

    // From (Seller)
    doc.setFont("helvetica", "bold");
    doc.text("FROM (Seller Details):", 40, 255);
    doc.setFont("helvetica", "normal");
    doc.text("Print World Shop", 40, 270);
    doc.text("Behind Kohinoor Lawn, Wathoda, Nagpur", 40, 285);
    doc.text("Helpline: 737XXXXXXX", 40, 300);
    doc.text("www.printworldshop.com", 40, 315);

    // Items Table
    doc.setFont("helvetica", "bold");
    doc.text("Items:", 40, 345);
    doc.setFont("helvetica", "normal");
    let startY = 360;
    items.forEach((item, idx) => {
      doc.text(`${idx + 1}. ${item.name} x${item.quantity} - ₹${item.price}`, 40, startY);
      startY += 15;
    });

    // Total
    doc.setFont("helvetica", "bold");
    doc.text(`Total: ₹${order.total_amount}`, 40, startY + 20);

    // Special instructions / notes
    doc.setFont("helvetica", "normal");
    doc.text("Special Instructions:", 40, startY + 50);

    // Convert to PDF buffer
    const pdfBuffer = doc.output("arraybuffer");

    return new Response(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=invoice_${orderId}.pdf`,
      },
    });
  } catch (err) {
    console.error("Invoice generation error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to generate invoice" },
      { status: 500 }
    );
  }
}
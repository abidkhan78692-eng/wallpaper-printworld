import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const [rows] = await pool.execute(
      `SELECT p.product_id, p.name, p.price, p.discount, p.slug, pi.image_url
       FROM products p
       JOIN product_images pi 
         ON p.product_id = pi.product_id AND pi.preference = 1`
    );

    return NextResponse.json({ success: true, products: rows });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

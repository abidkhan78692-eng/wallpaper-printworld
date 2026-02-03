// app/api/products/[category]/route.ts
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

interface Product {
  product_id: number;
  name: string;
  price: number;
  slug: string;
  category: string;
  image_url: string | null;
  wishlist_id: number | null;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ category: string }> }
) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    // Await the params Promise
    const resolvedParams = await params;
    const categoryName = resolvedParams.category
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    const userId = 10000; // Replace with actual user ID logic

    const [rows] = await pool.execute(
      `SELECT p.product_id, p.name, p.price, p.slug, p.category,
              pi.image_url, w.wishlist_id
       FROM products p
       LEFT JOIN product_images pi
         ON pi.product_id = p.product_id AND pi.preference = 1
       LEFT JOIN wishlist w
         ON w.product_id = p.product_id AND w.user_id = ?
       WHERE p.category = ?`,
      [userId, categoryName]
    );

    const products = rows as Product[];
    return NextResponse.json({ success: true, products });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
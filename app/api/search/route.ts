import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { RowDataPacket } from "mysql2/promise";

interface ProductRow extends RowDataPacket {
  product_id: number;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
  wishlist_id?: number | null;
}

async function getUserId(req: Request): Promise<number | null> {
  try {
    const cookieHeader = req.headers.get("cookie") || "";
    const authRes = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/me`,
      {
        headers: { Cookie: cookieHeader },
      }
    );

    if (!authRes.ok) return null;

    const authData: { success: boolean; user?: { id: number } } = await authRes.json();
    return authData.success && authData.user ? authData.user.id : null;
  } catch (error) {
    console.error("Error fetching user ID:", error);
    return null;
  }
}

export async function GET(req: Request) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim();

    if (!query) {
      return NextResponse.json({ success: false, products: [] });
    }

    const userId = await getUserId(req);

    const [rows] = await pool.execute<ProductRow[]>(
      `
      SELECT 
        p.product_id,
        p.name,
        p.slug,
        p.price,
        pi.image_url,
        w.wishlist_id
      FROM products p
      LEFT JOIN product_images pi 
        ON p.product_id = pi.product_id AND pi.preference = 1
      LEFT JOIN wishlist w
        ON w.product_id = p.product_id AND w.user_id = ?
      WHERE p.name LIKE ? 
         OR p.description LIKE ? 
         OR p.category LIKE ?
      LIMIT 20
      `,
      [userId, `%${query}%`, `%${query}%`, `%${query}%`]
    );

    return NextResponse.json({ success: true, products: rows });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error searching products";
    console.error("Search API error:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

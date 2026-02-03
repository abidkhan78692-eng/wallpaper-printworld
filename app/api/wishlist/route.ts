import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";

// Wishlist row type
interface WishlistRow extends RowDataPacket {
  wishlist_id: number;
  product_id: number;
  name: string;
  price: number;
  slug: string;
  image_url: string | null;
}

// Helper function to get user ID from auth/me endpoint
async function getUserId(req: Request): Promise<number | null> {
  try {
    const cookieHeader = req.headers.get("cookie");

    const authResponse = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/me`,
      {
        headers: { Cookie: cookieHeader || "" },
      }
    );

    if (!authResponse.ok) return null;

    const authData: { success: boolean; user?: { id: number } } =
      await authResponse.json();

    return authData.success && authData.user ? authData.user.id : null;
  } catch (error) {
    console.error("Error fetching user ID:", error);
    return null;
  }
}

// GET WISHLIST ITEMS
export async function GET(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const userId = await getUserId(req);
    if (!userId)
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });

    const [rows] = await pool.execute<WishlistRow[]>(
      `SELECT 
         w.wishlist_id,
         w.product_id,
         p.name,
         p.price,
         p.slug,
         pi.image_url
       FROM wishlist w
       JOIN products p ON w.product_id = p.product_id
       LEFT JOIN product_images pi 
         ON w.product_id = pi.product_id AND pi.preference = 1
       WHERE w.user_id = ?`,
      [userId]
    );

    return NextResponse.json({ success: true, items: rows });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching wishlist";
    console.error("Error fetching wishlist:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// ADD TO WISHLIST
export async function POST(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const { product_id } = (await req.json()) as { product_id: number };

    const userId = await getUserId(req);
    if (!userId)
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });

    if (!product_id)
      return NextResponse.json({ success: false, message: "Product ID is required" }, { status: 400 });

    await pool.execute(`INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)`, [
      userId,
      product_id,
    ]);

    return NextResponse.json({ success: true, message: "Added to wishlist" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error adding to wishlist";
    console.error("Error adding to wishlist:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// REMOVE FROM WISHLIST
export async function DELETE(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const { wishlist_id } = (await req.json()) as { wishlist_id: number };

    const userId = await getUserId(req);
    if (!userId)
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });

    if (!wishlist_id)
      return NextResponse.json({ success: false, message: "Wishlist ID is required" }, { status: 400 });

    await pool.execute(`DELETE FROM wishlist WHERE wishlist_id = ? AND user_id = ?`, [
      wishlist_id,
      userId,
    ]);

    return NextResponse.json({ success: true, message: "Removed from wishlist" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error deleting wishlist item";
    console.error("Error deleting wishlist item:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
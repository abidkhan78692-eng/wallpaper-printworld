import { cookies } from "next/headers";
import jwt, { JwtPayload } from "jsonwebtoken";
import { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";

// Define user row interface
interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  number: string | null;
  image_url: string | null;
  role: string;
}

// Count query results
interface CountRow extends RowDataPacket {
  totalOrders?: number;
  totalWishlist?: number;
  totalCart?: number;
}

// Address row
interface AddressRow extends RowDataPacket {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export async function GET() {
  try {
    const pool = getDb();
    if (!pool) {
      return new Response(
        JSON.stringify({ success: false, message: "Database unavailable" }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) throw new Error("Unauthorized");

    // JWT payload interface
    interface DecodedToken extends JwtPayload {
      id: number;
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as DecodedToken;

    const userId = decoded.id;

    // Fetch user info
    const [userRows] = await pool.execute<UserRow[]>(
      "SELECT id, name, email, number, image_url, role FROM users WHERE id = ?",
      [userId]
    );

    if (!userRows.length) throw new Error("User not found");
    const user = userRows[0];

    // Count total orders
    const [[orderRow]] = await pool.execute<CountRow[]>(
      "SELECT COUNT(*) as totalOrders FROM orders WHERE user_id = ?",
      [userId]
    );
    const totalOrders = orderRow.totalOrders ?? 0;

    // Count total wishlist
    const [[wishlistRow]] = await pool.execute<CountRow[]>(
      "SELECT COUNT(*) as totalWishlist FROM wishlist WHERE user_id = ?",
      [userId]
    );
    const totalWishlist = wishlistRow.totalWishlist ?? 0;

    // Count total cart
    const [[cartRow]] = await pool.execute<CountRow[]>(
      "SELECT COUNT(*) as totalCart FROM cart WHERE user_id = ?",
      [userId]
    );
    const totalCart = cartRow.totalCart ?? 0;

    // Fetch addresses
    const [addresses] = await pool.execute<AddressRow[]>(
      "SELECT street, city, state, pincode, country FROM address WHERE user_id = ?",
      [userId]
    );

    return new Response(
      JSON.stringify({
        success: true,
        user: { ...user, totalOrders, totalWishlist, totalCart, addresses },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unauthorized";
    return new Response(
      JSON.stringify({ success: false, message }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }
}
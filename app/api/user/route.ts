import { cookies } from "next/headers";
import jwt, { JwtPayload } from "jsonwebtoken";
import { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";

// User row interface
interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  number: string | null;
  image_url: string | null;
}

export async function PUT(req: Request) {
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

    // Strongly type JWT payload
    interface DecodedToken extends JwtPayload {
      id: number;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as DecodedToken;
    const userId = decoded.id;

    const body = await req.json();
    const { number } = body as { number: string };

    if (!number) throw new Error("Number is required");

    // Update user number
    await pool.execute("UPDATE users SET number = ? WHERE id = ?", [number, userId]);

    // Fetch updated user
    const [userRows] = await pool.execute<UserRow[]>(
      "SELECT id, name, email, number, image_url FROM users WHERE id = ?",
      [userId]
    );

    const user = userRows[0];

    return new Response(
      JSON.stringify({ success: true, user }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err: unknown) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Unauthorized";
    return new Response(
      JSON.stringify({ success: false, message }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }
}
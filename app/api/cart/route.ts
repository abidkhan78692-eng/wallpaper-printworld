import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";

// =========================
// USER INPUT TYPE DEFINITIONS
// =========================

type WidthHeightInput = { width: number; height: number };
type ChoiceInputType = { selected: string[] };
type DropdownInputType = { selected: string };
type NormalInputType = { text: string };
type ImageDescriptionInput = { image: string; description: string };

type UserInput =
  | WidthHeightInput
  | ChoiceInputType
  | DropdownInputType
  | NormalInputType
  | ImageDescriptionInput
  | null;

// =========================
// CART ROW INTERFACE
// =========================
interface CartRow extends RowDataPacket {
  cart_id: number;
  product_id: number;
  user_input: string | null;
  quantity: number;
  price: number;
  name: string;
  gst: number;
  image_url: string | null;
  moq: number | null;
  input_details: string | null;
  discount: number; // Discount rate as decimal (e.g., 0.20 for 20%)
}

// =========================
// FETCH USER ID FROM AUTH
// =========================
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

    const authData = (await authResponse.json()) as {
      success: boolean;
      user?: { id: number };
    };

    return authData.success && authData.user ? authData.user.id : null;
  } catch (error) {
    console.error("Error fetching user ID:", error);
    return null;
  }
}

// =========================
// ADD TO CART
// =========================
export async function POST(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const body = (await req.json()) as {
      product_id: number;
      userInput: UserInput;
      price: number;
      quantity: number;
    };

    const { product_id, userInput, price, quantity } = body;

    const userId = await getUserId(req);
    if (!userId)
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );

    const userInputStr =
      userInput && Object.keys(userInput).length > 0
        ? JSON.stringify(userInput)
        : null;

    if (!price || price <= 0)
      return NextResponse.json(
        { success: false, message: "Invalid price" },
        { status: 400 }
      );

    if (!quantity || quantity < 1)
      return NextResponse.json(
        { success: false, message: "Quantity must be at least 1" },
        { status: 400 }
      );

    // Fetch MOQ
    const [productRows] = await pool.execute<RowDataPacket[]>(
      "SELECT moq FROM products WHERE product_id = ?",
      [product_id]
    );

    const moq = productRows.length > 0 ? (productRows[0].moq as number) || 1 : 1;

    if (quantity < moq) {
      return NextResponse.json({
        success: false,
        message: `Quantity cannot be less than MOQ (${moq})`,
      });
    }

    await pool.execute(
      `INSERT INTO cart (user_id, product_id, price, user_input, quantity)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         quantity = quantity + VALUES(quantity),
         price = VALUES(price),
         user_input = VALUES(user_input)`,
      [userId, product_id, price, userInputStr, quantity]
    );

    return NextResponse.json({ success: true, message: "Added to cart" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error adding to cart";
    console.error("Error adding to cart:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// =========================
// GET CART ITEMS
// =========================
export async function GET(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const userId = await getUserId(req);
    if (!userId)
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );

    const [rows] = await pool.execute<CartRow[]>(
      `SELECT 
         c.cart_id,
         c.product_id,
         c.user_input,
         c.quantity,
         c.price,
         p.name,
         CAST(REPLACE(p.gst, '%','') AS UNSIGNED) AS gst,
         p.moq,
         p.discount,
         p.input_details,
         pi.image_url
       FROM cart c
       JOIN products p ON c.product_id = p.product_id
       LEFT JOIN product_images pi 
         ON c.product_id = pi.product_id AND pi.preference = 1
       WHERE c.user_id = ?`,
      [userId]
    );

    return NextResponse.json({ success: true, items: rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error fetching cart";
    console.error("Error fetching cart:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// =========================
// UPDATE QUANTITY
// =========================
export async function PATCH(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const { cart_id, quantity } = (await req.json()) as {
      cart_id: number;
      quantity: number;
    };

    const userId = await getUserId(req);
    if (!userId)
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );

    if (!cart_id || quantity < 1)
      return NextResponse.json(
        { success: false, message: "Invalid cart_id or quantity" },
        { status: 400 }
      );

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT p.moq 
       FROM cart c
       JOIN products p ON c.product_id = p.product_id
       WHERE c.cart_id = ? AND c.user_id = ?`,
      [cart_id, userId]
    );

    if (rows.length === 0)
      return NextResponse.json(
        { success: false, message: "Cart item not found" },
        { status: 404 }
      );

    const moq = (rows[0].moq as number) || 1;

    if (quantity < moq) {
      return NextResponse.json({
        success: false,
        message: `Quantity cannot be less than MOQ (${moq})`,
      });
    }

    await pool.execute(
      "UPDATE cart SET quantity = ? WHERE cart_id = ? AND user_id = ?",
      [quantity, cart_id, userId]
    );

    return NextResponse.json({ success: true, message: "Quantity updated" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error updating quantity";
    console.error("Error updating quantity:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

// =========================
// DELETE CART ITEM
// =========================
export async function DELETE(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json({ success: false, message: "Database unavailable" }, { status: 503 });
    }

    const { cart_id } = (await req.json()) as { cart_id: number };
    const userId = await getUserId(req);

    if (!userId)
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );

    if (!cart_id)
      return NextResponse.json(
        { success: false, message: "cart_id is required" },
        { status: 400 }
      );

    await pool.execute("DELETE FROM cart WHERE cart_id = ? AND user_id = ?", [
      cart_id,
      userId,
    ]);

    return NextResponse.json({ success: true, message: "Item removed" });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error deleting cart item";
    console.error("Error deleting cart item:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

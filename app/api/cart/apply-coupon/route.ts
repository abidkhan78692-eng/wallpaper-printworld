import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";

interface CouponRow extends RowDataPacket {
  coupon_id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  is_active: boolean;
}

// POST - Apply coupon code
export async function POST(req: Request) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { code, cart_total } = body;

    if (!code) {
      return NextResponse.json(
        { success: false, message: "Coupon code is required" },
        { status: 400 }
      );
    }

    // Convert to uppercase for comparison
    const cleanCode = code.trim().toUpperCase();

    // Fetch coupon from database
    const [rows] = await pool.query<CouponRow[]>(
      `SELECT * FROM coupons WHERE code = ? AND is_active = TRUE LIMIT 1`,
      [cleanCode]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Invalid or inactive coupon code" },
        { status: 400 }
      );
    }

    const coupon = rows[0];
    let discount_amount = 0;

    // Calculate discount based on type
    if (coupon.discount_type === "percentage") {
      discount_amount = (cart_total * coupon.discount_value) / 100;
    } else if (coupon.discount_type === "fixed") {
      discount_amount = coupon.discount_value;
    }

    // Ensure discount doesn't exceed cart total
    discount_amount = Math.min(discount_amount, cart_total);

    return NextResponse.json({
      success: true,
      discount_amount: Number(discount_amount.toFixed(2)),
      coupon: {
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
      },
      message: `Coupon applied! ${
        coupon.discount_type === "percentage"
          ? `${coupon.discount_value}% off`
          : `₹${coupon.discount_value} off`
      }`,
    });
  } catch (error) {
    console.error("Error applying coupon:", error);
    return NextResponse.json(
      { success: false, message: "Failed to apply coupon" },
      { status: 500 }
    );
  }
}

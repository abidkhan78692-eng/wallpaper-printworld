import { NextResponse } from "next/server";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getDb } from "@/lib/db";

interface CouponRow extends RowDataPacket {
  coupon_id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// GET - Fetch all coupons
export async function GET() {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const [rows] = await pool.query<CouponRow[]>(
      `SELECT * FROM coupons ORDER BY created_at DESC`
    );

    return NextResponse.json({ success: true, coupons: rows });
  } catch (error) {
    console.error("Error fetching coupons:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch coupons" },
      { status: 500 }
    );
  }
}

// POST - Create new coupon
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
    const { code, discount_type, discount_value, is_active } = body;

    // Validation
    if (!code || !discount_type || discount_value === undefined) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Convert code to uppercase and remove spaces
    const cleanCode = code.trim().toUpperCase().replace(/\s+/g, "");

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO coupons (code, discount_type, discount_value, is_active) 
       VALUES (?, ?, ?, ?)`,
      [cleanCode, discount_type, discount_value, is_active ?? true]
    );

    return NextResponse.json({
      success: true,
      message: "Coupon created successfully",
      coupon_id: result.insertId,
    });
  } catch (error: unknown) {
    console.error("Error creating coupon:", error);
    
    // Check for duplicate code error
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { success: false, message: "Coupon code already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to create coupon" },
      { status: 500 }
    );
  }
}

// PUT - Update coupon
export async function PUT(req: Request) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { coupon_id, code, discount_type, discount_value, is_active } = body;

    if (!coupon_id) {
      return NextResponse.json(
        { success: false, message: "Coupon ID is required" },
        { status: 400 }
      );
    }

    // Convert code to uppercase and remove spaces if provided, use null instead of undefined
    const cleanCode = code ? code.trim().toUpperCase().replace(/\s+/g, "") : null;

    await pool.execute(
      `UPDATE coupons 
       SET code = COALESCE(?, code),
           discount_type = COALESCE(?, discount_type),
           discount_value = COALESCE(?, discount_value),
           is_active = COALESCE(?, is_active)
       WHERE coupon_id = ?`,
      [
        cleanCode, 
        discount_type ?? null, 
        discount_value ?? null, 
        is_active ?? null, 
        coupon_id
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Coupon updated successfully",
    });
  } catch (error: unknown) {
    console.error("Error updating coupon:", error);
    
    // Check for duplicate code error
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { success: false, message: "Coupon code already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to update coupon" },
      { status: 500 }
    );
  }
}

// DELETE - Delete coupon
export async function DELETE(req: Request) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { coupon_id } = body;

    if (!coupon_id) {
      return NextResponse.json(
        { success: false, message: "Coupon ID is required" },
        { status: 400 }
      );
    }

    await pool.execute(`DELETE FROM coupons WHERE coupon_id = ?`, [coupon_id]);

    return NextResponse.json({
      success: true,
      message: "Coupon deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete coupon" },
      { status: 500 }
    );
  }
}

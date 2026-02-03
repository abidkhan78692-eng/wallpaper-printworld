import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { RowDataPacket } from "mysql2";

interface SubcategoryRow extends RowDataPacket {
  id: number;
  parent_id: number;
  name: string;
  slug: string;
  image_url: string;
  display_order: number;
  is_active: number;
  created_at: Date;
  updated_at: Date;
}

export async function GET() {
  try {
    const db = getDb();

    if (!db) {
      return NextResponse.json(
        {
          success: false,
          error: "Database connection not available",
        },
        { status: 500 }
      );
    }

    // Get only subcategories (where parent_id IS NOT NULL)
    const [rows] = await db.query<SubcategoryRow[]>(
      `SELECT * FROM categories 
       WHERE parent_id IS NOT NULL 
       AND is_active = 1 
       ORDER BY display_order ASC, name ASC`
    );

    return NextResponse.json({
      success: true,
      subcategories: rows,
    });
  } catch (error) {
    console.error("Error fetching subcategories:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch subcategories",
      },
      { status: 500 }
    );
  }
}
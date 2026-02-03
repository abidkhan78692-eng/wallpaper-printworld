import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { RowDataPacket } from "mysql2/promise";

interface Category extends RowDataPacket {
  id: number;
  name: string;
  slug: string;
  image_url: string;
  parent_id: number | null;
  is_active: number;
}

export async function GET(request: NextRequest) {
  const pool = getDb();

  if (!pool) {
    return NextResponse.json(
      { success: false, message: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const url = new URL(request.url);
    const slug = url.searchParams.get("slug");
    const parent_id = url.searchParams.get("parent_id");

    /* -----------------------------------------------
       1️⃣ Get a main category by slug (example: wallpaper)
    ------------------------------------------------- */
    if (slug) {
      const [rows] = await pool.execute<Category[]>(
        `SELECT * FROM categories 
         WHERE slug = ? 
         AND is_active = 1
         LIMIT 1`,
        [slug]
      );

      return NextResponse.json({
        success: true,
        category: rows[0] || null,
      });
    }

    /* -----------------------------------------------
       2️⃣ Get subcategories via parent_id
    ------------------------------------------------- */
    if (parent_id) {
      const [rows] = await pool.execute<Category[]>(
        `SELECT id, name, slug, image_url, parent_id
         FROM categories
         WHERE parent_id = ?
         AND is_active = 1
         ORDER BY display_order ASC`,
        [Number(parent_id)]
      );

      return NextResponse.json({
        success: true,
        categories: rows,
      });
    }

    /* -----------------------------------------------
       3️⃣ Get all main categories (default)
    ------------------------------------------------- */
    const [rows] = await pool.execute<Category[]>(
      `SELECT id, name, slug, image_url, parent_id
       FROM categories
       WHERE parent_id IS NULL
       AND is_active = 1
       ORDER BY display_order ASC`
    );

    return NextResponse.json({
      success: true,
      categories: rows,
    });

  } catch (error: unknown) {
    console.error("Error fetching categories:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to fetch categories",
      },
      { status: 500 }
    );
  }
}

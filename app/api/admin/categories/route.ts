import { NextRequest, NextResponse } from 'next/server';
import mysql, { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

interface Category extends RowDataPacket {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  image_url: string;
  display_order: number;
  is_active: number;
  created_at?: string;
  updated_at?: string;
}

/* ============================
    GET - Fetch categories
=============================== */
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const searchParams = url.searchParams;

    const id = searchParams.get("id");
    const parent_id = searchParams.get("parent_id");
    const activeOnly = searchParams.get("active") === "true";

    // Fetch single category by ID
    if (id) {
      const [rows] = await pool.execute<Category[]>(
        "SELECT * FROM categories WHERE id = ?",
        [Number(id)]
      );

      return NextResponse.json({
        success: true,
        category: rows[0] || null
      });
    }

    // Fetch subcategories
    if (parent_id) {
      const query = `
        SELECT * FROM categories 
        WHERE parent_id = ? 
        ${activeOnly ? "AND is_active = 1" : ""}
        ORDER BY display_order ASC, id ASC
      `;

      const [rows] = await pool.execute<Category[]>(query, [Number(parent_id)]);

      return NextResponse.json({
        success: true,
        categories: rows
      });
    }

    // Fetch main categories
    const query = `
      SELECT * FROM categories 
      WHERE parent_id IS NULL
      ${activeOnly ? "AND is_active = 1" : ""}
      ORDER BY display_order ASC, id ASC
    `;

    const [rows] = await pool.execute<Category[]>(query);

    return NextResponse.json({
      success: true,
      categories: rows
    });

  } catch (error: unknown) {
    console.error("Error fetching categories:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

/* ============================
    POST - Create category
=============================== */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      name: string;
      image_url: string;
      display_order?: number;
      parent_id?: number | null;
    };

    const { name, image_url, display_order = 0, parent_id = null } = body;

    if (!name || !image_url) {
      return NextResponse.json(
        { success: false, error: "Name and image URL are required" },
        { status: 400 }
      );
    }

    const slug = name.toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO categories (name, slug, image_url, display_order, parent_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, slug, image_url, display_order, parent_id]
    );

    return NextResponse.json({
      success: true,
      category: {
        id: result.insertId,
        name,
        slug,
        image_url,
        display_order,
        parent_id
      }
    });

  } catch (error: unknown) {
    console.error("Error creating category:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

/* ============================
    PUT - Update category
=============================== */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json() as {
      id: number;
      name?: string;
      image_url?: string;
      display_order?: number;
      is_active?: boolean;
      parent_id?: number | null;
    };

    const { id, name, image_url, display_order, is_active, parent_id } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Category ID is required" },
        { status: 400 }
      );
    }

    const updates: string[] = [];
    const values: (string | number | null)[] = [];

    if (name !== undefined) {
      const slug = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
      updates.push("name = ?", "slug = ?");
      values.push(name, slug);
    }

    if (image_url !== undefined) {
      updates.push("image_url = ?");
      values.push(image_url);
    }

    if (display_order !== undefined) {
      updates.push("display_order = ?");
      values.push(display_order);
    }

    if (is_active !== undefined) {
      updates.push("is_active = ?");
      values.push(is_active ? 1 : 0);
    }

    if (parent_id !== undefined) {
      updates.push("parent_id = ?");
      values.push(parent_id);
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await pool.execute(
      `UPDATE categories SET ${updates.join(", ")} WHERE id = ?`,
      values
    );

    return NextResponse.json({
      success: true,
      message: "Category updated successfully"
    });

  } catch (error: unknown) {
    console.error("Error updating category:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

/* ============================
    DELETE - Remove category
=============================== */
export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Category ID is required" },
        { status: 400 }
      );
    }

    await pool.execute("DELETE FROM categories WHERE id = ?", [Number(id)]);

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully"
    });

  } catch (error: unknown) {
    console.error("Error deleting category:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

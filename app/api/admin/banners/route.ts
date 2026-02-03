// app/api/admin/banners/route.ts
import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getDb } from "@/lib/db";

interface Banner extends RowDataPacket {
  id: number;
  title: string;
  image_url: string;
  link?: string | null;
  display_order: number;
  is_active: number;
  created_at?: string;
  updated_at?: string;
}

// GET - fetch banners
export async function GET(request: NextRequest) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { success: false, error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("active") === "true";

    let query = "SELECT * FROM banners";
    if (activeOnly) query += " WHERE is_active = 1";
    query += " ORDER BY display_order ASC, id ASC";

    const [rows] = await pool.execute<Banner[]>(query);
    return NextResponse.json({ success: true, banners: rows });
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error("Unknown error");
    console.error("Error fetching banners:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST - create banner
export async function POST(request: NextRequest) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { success: false, error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      image_url?: string;
      link?: string;
      display_order?: number;
    };

    const { title, image_url, link, display_order } = body;

    if (!title || !image_url) {
      return NextResponse.json({ success: false, error: "Title and image URL required" }, { status: 400 });
    }

    const [result] = await pool.execute<ResultSetHeader>(
      "INSERT INTO banners (title, image_url, link, display_order, is_active) VALUES (?, ?, ?, ?, ?)",
      [title, image_url, link || "", display_order || 0, 1]
    );

    return NextResponse.json({
      success: true,
      banner: { id: result.insertId, title, image_url, link, display_order: display_order || 0 },
    }, { status: 201 });
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error("Unknown error");
    console.error("Error adding banner:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PUT - update banner
export async function PUT(request: NextRequest) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { success: false, error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: number;
      title?: string;
      image_url?: string;
      link?: string;
      display_order?: number;
      is_active?: boolean;
    };

    const { id, title, image_url, link, display_order, is_active } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Banner ID required" }, { status: 400 });
    }

    const updates: string[] = [];
    const values: (string | number)[] = [];

    if (title !== undefined) {
      updates.push("title = ?");
      values.push(title);
    }
    if (image_url !== undefined) {
      updates.push("image_url = ?");
      values.push(image_url);
    }
    if (link !== undefined) {
      updates.push("link = ?");
      values.push(link);
    }
    if (display_order !== undefined) {
      updates.push("display_order = ?");
      values.push(display_order);
    }
    if (is_active !== undefined) {
      updates.push("is_active = ?");
      values.push(is_active ? 1 : 0);
    }

    if (updates.length === 0) {
      return NextResponse.json({ success: false, error: "No fields to update" }, { status: 400 });
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    await pool.execute(`UPDATE banners SET ${updates.join(", ")} WHERE id = ?`, values);

    return NextResponse.json({ success: true, message: "Banner updated successfully" });
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error("Unknown error");
    console.error("Error updating banner:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE - remove banner
export async function DELETE(request: NextRequest) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json(
      { success: false, error: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Banner ID required" }, { status: 400 });
    }

    await pool.execute("DELETE FROM banners WHERE id = ?", [Number(id)]);
    return NextResponse.json({ success: true, message: "Banner deleted successfully" });
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error("Unknown error");
    console.error("Error deleting banner:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
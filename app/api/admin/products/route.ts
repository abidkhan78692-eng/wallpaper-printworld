import { NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";

// ---------- Interfaces ----------
interface ProductImage {
  url: string;
  preference: number;
}

interface InputDetails {
  input_type: string;
  input_details: string[] | Record<string, unknown>;
}

interface ProductRow extends RowDataPacket {
  product_id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  gst: string;
  moq: number | null;
  discount: number; // Discount rate as decimal (e.g., 0.20 for 20%)
  input_details: string | InputDetails | null;
}

// ===================== GET PRODUCTS =====================
export async function GET() {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json(
        { error: "Database unavailable" },
        { status: 503 }
      );
    }

    const [rows] = await pool.query<ProductRow[]>(
      `SELECT 
          p.product_id, 
          p.name, 
          p.description, 
          p.price, 
          p.category, 
          p.gst, 
          p.moq,
          p.discount,
          p.input_details,
          JSON_ARRAYAGG(
            JSON_OBJECT('url', i.image_url, 'preference', i.preference)
          ) AS images
       FROM products p
       LEFT JOIN product_images i ON p.product_id = i.product_id
       GROUP BY p.product_id
       ORDER BY p.product_id DESC`
    );

    // Parse input_details JSON safely
    const parsedRows = rows.map((row) => ({
      ...row,
      input_details:
        typeof row.input_details === "string"
          ? (JSON.parse(row.input_details) as InputDetails)
          : row.input_details,
    }));

    return NextResponse.json(parsedRows);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// ===================== CREATE PRODUCT =====================
export async function POST(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json(
        { error: "Database unavailable" },
        { status: 503 }
      );
    }

    const body = (await req.json()) as {
      name: string;
      description: string;
      price: number;
      category: string;
      gst: "0%" | "5%" | "18%";
      moq?: number | null;
      discount?: number; // Discount rate as decimal (0-0.99)
      images: ProductImage[];
      input_details?: InputDetails | null;
    };

    const { name, description, price, category, gst, moq, discount, images, input_details } =
      body;

    if (!name || !price || !category || !gst || !images || images.length === 0) {
      return NextResponse.json(
        {
          error:
            "Name, price, category, GST, and at least one image are required.",
        },
        { status: 400 }
      );
    }

    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO products (name, description, price, category, gst, moq, discount, input_details) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        name,
        description,
        price,
        category,
        gst,
        moq ?? null,
        discount ?? 0.00,
        input_details ? JSON.stringify(input_details) : null,
      ]
    );

    const productId = result.insertId;

    for (const img of images) {
      await pool.query(
        "INSERT INTO product_images (product_id, image_url, preference) VALUES (?, ?, ?)",
        [productId, img.url, img.preference]
      );
    }

    return NextResponse.json({ message: "✅ Product added successfully" });
  } catch (error) {
    console.error("Error adding product:", error);
    return NextResponse.json(
      { error: "Failed to add product" },
      { status: 500 }
    );
  }
}

// ===================== UPDATE PRODUCT =====================
export async function PUT(req: Request) {
  let connection;
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json(
        { error: "Database unavailable" },
        { status: 503 }
      );
    }

    const body = (await req.json()) as {
      product_id: number;
      name: string;
      description: string;
      price: number;
      category: string;
      gst: "0%" | "5%" | "18%";
      moq?: number | null;
      discount?: number; // Discount rate as decimal (0-0.99)
      images?: ProductImage[];
      input_details?: InputDetails | null;
    };

    const {
      product_id,
      name,
      description,
      price,
      category,
      gst,
      moq,
      discount,
      images,
      input_details,
    } = body;

    if (!product_id || !name || !price || !category || !gst) {
      return NextResponse.json(
        {
          error:
            "Product ID, name, price, category, and GST are required fields.",
        },
        { status: 400 }
      );
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      await connection.query(
        "UPDATE products SET name=?, description=?, price=?, category=?, gst=?, moq=?, discount=?, input_details=? WHERE product_id=?",
        [
          name,
          description,
          price,
          category,
          gst,
          moq ?? null,
          discount ?? 0.00,
          input_details ? JSON.stringify(input_details) : null,
          product_id,
        ]
      );

      if (images && images.length > 0) {
        await connection.query("DELETE FROM product_images WHERE product_id=?", [
          product_id,
        ]);
        for (const img of images) {
          await connection.query(
            "INSERT INTO product_images (product_id, image_url, preference) VALUES (?, ?, ?)",
            [product_id, img.url, img.preference]
          );
        }
      }

      await connection.commit();
      return NextResponse.json({ message: "✅ Product updated successfully" });
    } catch (err) {
      await connection.rollback();
      throw err;
    }
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  } finally {
    if (connection) connection.release();
  }
}

// ===================== DELETE PRODUCT =====================
export async function DELETE(req: Request) {
  try {
    const pool = getDb();
    if (!pool) {
      return NextResponse.json(
        { error: "Database unavailable" },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { product_id: number };
    const { product_id } = body;

    if (!product_id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    await pool.query("DELETE FROM products WHERE product_id=?", [product_id]);
    await pool.query("DELETE FROM product_images WHERE product_id=?", [
      product_id,
    ]);

    return NextResponse.json({ message: "✅ Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}

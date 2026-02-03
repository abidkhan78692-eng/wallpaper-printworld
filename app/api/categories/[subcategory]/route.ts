import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";

interface ProductRow extends RowDataPacket {
  product_id: number;
  name: string;
  description: string;
  price: number;
  slug: string;
  category: string;
  average_rating: number;
  total_reviews: number;
}

interface ImageRow extends RowDataPacket {
  image_id: number;
  product_id: number;
  image_url: string;
  preference: number;
}

export async function GET(
  req: Request,
  context: { params: Promise<{ subcategory: string }> }
) {
  const pool = getDb();

  if (!pool) {
    return NextResponse.json(
      { success: false, message: "Database unavailable" },
      { status: 503 }
    );
  }

  try {
    const { subcategory } = await context.params;
    console.log("API → subcategory =", subcategory);

    // 1️⃣ Fetch products with category = subcategory
    const [products] = await pool.execute<ProductRow[]>(
      `
      SELECT 
        product_id,
        name,
        description,
        price,
        slug,
        category,
        average_rating,
        total_reviews
      FROM products
      WHERE LOWER(category) = LOWER(?)
      ORDER BY product_id DESC
    `,
      [subcategory]
    );

    if (products.length === 0) {
      return NextResponse.json({
        success: true,
        products: [],
        message: "No products found in this subcategory.",
      });
    }

    // 2️⃣ Fetch images for these products
    const productIds = products.map((p) => p.product_id);

    const [images] = await pool.execute<ImageRow[]>(
      `
      SELECT 
        image_id,
        product_id,
        image_url,
        preference
      FROM product_images
      WHERE product_id IN (${productIds.map(() => "?").join(",")})
      ORDER BY preference ASC
    `,
      productIds
    );

    // 3️⃣ Attach images to corresponding products
    const productsWithImages = products.map((product) => ({
      ...product,
      images: images.filter((img) => img.product_id === product.product_id),
    }));

    return NextResponse.json({
      success: true,
      products: productsWithImages,
    });

  } catch (error: unknown) {
    console.error("❌ SUBCATEGORY API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

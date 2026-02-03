// app/products/[product]/page.tsx
import React from "react";
import { getDb } from "@/lib/db";
import type { RowDataPacket } from "mysql2";
import ProductDetailsClient from "@/components/ProductDetailsClient";

// ----------------------------
// TYPES FOR INPUT DETAILS
// ----------------------------
type ParsedInputDetails =
  | { input_type: "width_height"; input_details: ["width", "height"] }
  | { input_type: "choice"; input_details: string[] }
  | { input_type: "dropdown"; input_details: string[] }
  | { input_type: "normal"; input_details: "text" }
  | { input_type: "image_description"; input_details: ["image", "description"] };

// ------------------------
// PAGE PROPS
// ------------------------
interface ProductPageProps {
  params: Promise<{ product: string }>;
}

// ------------------------
// PRODUCT TYPES
// ------------------------
interface ProductRow extends RowDataPacket {
  product_id: number;
  name: string;
  price: number;
  description: string;
  slug: string;
  input_details?: ParsedInputDetails;
  moq?: number;
  category?: string;
}

interface ProductRowRaw extends RowDataPacket {
  product_id: number;
  name: string;
  price: number;
  description: string;
  slug: string;
  input_details?: string | null;
  moq?: number;
  category?: string;
}

interface ProductImageRow extends RowDataPacket {
  image_id: number;
  product_id: number;
  image_url: string;
  preference: number;
}

// ------------------------
// PAGE COMPONENT
// ------------------------
const ProductPage = async ({ params }: ProductPageProps) => {
  const { product: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);

  const conn = getDb();
  if (!conn) return <div>Database unavailable</div>;

  const [rows] = await conn.execute<ProductRowRaw[]>(
    "SELECT * FROM products WHERE slug = ?",
    [slug]
  );

  const rawRecord = rows.length > 0 ? rows[0] : null;
  if (!rawRecord) return <div>Product not found 😢</div>;

  // Convert raw DB row to typed object
  const record: ProductRow = {
    ...rawRecord,
    input_details: undefined,
  };

  if (rawRecord.input_details && typeof rawRecord.input_details === "string") {
    try {
      record.input_details = JSON.parse(rawRecord.input_details) as ParsedInputDetails;
    } catch (e) {
      console.error("Failed to parse input_details:", e);
    }
  }

  const [images] = await conn.execute<ProductImageRow[]>(
    "SELECT * FROM product_images WHERE product_id = ? ORDER BY preference ASC",
    [record.product_id]
  );

  return <ProductDetailsClient record={record} images={images} />;
};

export default ProductPage;

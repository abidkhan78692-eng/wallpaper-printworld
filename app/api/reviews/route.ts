import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { RowDataPacket } from "mysql2";

interface Review extends RowDataPacket {
  review_id: number;
  product_id: number;
  user_id: number;
  rating: number;
  comment: string;
  created_at: string;
  user_name?: string;
  user_image?: string;
}

interface ReviewStats extends RowDataPacket {
  average_rating: number | null;
  total_reviews: number;
}

interface ExistingReview extends RowDataPacket {
  review_id: number;
}

// GET reviews for a product
export async function GET(req: NextRequest) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const product_id = req.nextUrl.searchParams.get("product_id");
  if (!product_id) {
    return NextResponse.json(
      { success: false, message: "Missing product_id" },
      { status: 400 }
    );
  }

  try {
    const [reviews] = await pool.query<Review[]>(
      `SELECT r.review_id, r.product_id, r.user_id, r.rating, r.comment, r.created_at,
              u.name as user_name, u.image_url as user_image
       FROM reviews r
       LEFT JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ?
       ORDER BY r.created_at DESC`,
      [product_id]
    );

    const [statsResult] = await pool.query<ReviewStats[]>(
      `SELECT AVG(rating) as average_rating, COUNT(*) as total_reviews
       FROM reviews
       WHERE product_id = ?`,
      [product_id]
    );

    const stats = statsResult[0] || {
      average_rating: 0,
      total_reviews: 0,
    };

    return NextResponse.json({
      success: true,
      reviews,
      stats,
    });
  } catch (err) {
    console.error("Error fetching reviews:", err);
    return NextResponse.json(
      { success: false, message: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

// POST a new review
export async function POST(req: NextRequest) {
  const pool = getDb();
  if (!pool) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    const body = await req.json();
    const { product_id, rating, comment } = body;

    if (!product_id || !rating || !comment) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const userRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { cookie: req.headers.get("cookie") || "" },
    });

    if (!userRes.ok) {
      return NextResponse.json(
        { success: false, message: "You must be logged in to submit a review" },
        { status: 401 }
      );
    }

    const userData: { user?: { id: number } } = await userRes.json();
    const user_id = userData.user?.id;
    if (!user_id) {
      return NextResponse.json(
        { success: false, message: "You must be logged in to submit a review" },
        { status: 401 }
      );
    }

    const [existing] = await pool.query<ExistingReview[]>(
      `SELECT review_id FROM reviews WHERE product_id = ? AND user_id = ?`,
      [product_id, user_id]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, message: "You have already reviewed this product" },
        { status: 400 }
      );
    }

    await pool.query(
      `INSERT INTO reviews (product_id, user_id, rating, comment, created_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [product_id, user_id, rating, comment]
    );

    return NextResponse.json({
      success: true,
      message: "Review submitted successfully",
    });
  } catch (err) {
    console.error("Error submitting review:", err);
    return NextResponse.json(
      { success: false, message: "Failed to submit review" },
      { status: 500 }
    );
  }
}

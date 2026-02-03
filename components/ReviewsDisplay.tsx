"use client";

import { useEffect, useState, useCallback } from "react";
import { FiStar } from "react-icons/fi";

interface Review {
  review_id: number;
  product_id: number;
  user_id: number;
  rating: number;
  comment: string;
  created_at: string;
  user_name: string;
}

interface ReviewStats {
  average_rating: number;
  total_reviews: number;
}

interface ReviewsDisplayProps {
  productId: number;
  refreshTrigger?: number;
}

export default function ReviewsDisplay({ productId, refreshTrigger }: ReviewsDisplayProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/reviews?product_id=${productId}`);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to fetch reviews");
      }

      const data = await res.json();
      setReviews(data.reviews || []);
      setStats(data.stats || null);
    } catch (err) {
      if (err instanceof Error) {
        console.error("Error fetching reviews:", err);
        setError(err.message);
      } else {
        console.error("Unknown error:", err);
        setError("An unexpected error occurred while fetching reviews");
      }
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews, refreshTrigger]);

  const renderStars = (rating: number) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar
          key={star}
          size={16}
          className={star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
        />
      ))}
    </div>
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) return <p className="text-center text-gray-600 py-4">Loading reviews...</p>;
  if (error) return <p className="text-center text-red-500 py-4">{error}</p>;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-6">
      <h3 className="text-2xl font-semibold mb-4 text-gray-800">Customer Reviews</h3>

      {stats && stats.total_reviews > 0 && (
        <div className="mb-6 pb-6 border-b">
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold text-gray-800">
              {Number(stats.average_rating).toFixed(1)}
            </div>
            <div>
              {renderStars(Math.round(Number(stats.average_rating)))}
              <p className="text-sm text-gray-600 mt-1">
                Based on {stats.total_reviews} review
                {stats.total_reviews !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="text-gray-600 text-center py-4">
          No reviews yet. Be the first to review!
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.review_id} className="border-b last:border-b-0 pb-4 last:pb-0">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {renderStars(review.rating)}
                    <span className="text-sm font-semibold text-gray-800">
                      {review.user_name || "Anonymous"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{formatDate(review.created_at)}</p>
                </div>
              </div>
              {review.comment && <p className="text-gray-700 text-sm mt-2">{review.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

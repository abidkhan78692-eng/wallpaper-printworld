"use client";

import React, { useEffect, useState } from "react";
import ProductCard, { Product } from "@/components/Card";

interface WishlistItem {
  wishlist_id: number;
  product_id: number;
  name: string;
  price: number;
  slug: string;
  image_url: string | null;
}

const WishlistPage: React.FC = () => {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const res = await fetch("/api/wishlist");
        const data: { success: boolean; items?: WishlistItem[] } = await res.json();
        if (data.success && data.items) {
          const transformed: Product[] = data.items.map((item) => ({
            product_id: item.product_id,
            name: item.name,
            price: item.price,
            image_url: item.image_url ?? "/placeholder.png",
            wishlist_id: item.wishlist_id ?? null,
            slug: item.slug,
          }));
          setItems(transformed);
        }
      } catch (error) {
        console.error("Error fetching wishlist:", error);
      }
    };
    fetchWishlist();
  }, []);

  // Remove item from wishlist
  const handleWishlistToggle = async (product: Product) => {
    if (!product.wishlist_id) return; // Only remove existing wishlist items

    try {
      const res = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wishlist_id: product.wishlist_id }),
      });
      const data: { success: boolean; message?: string } = await res.json();
      if (data.success) {
        setItems((prev) =>
          prev.filter((item) => item.wishlist_id !== product.wishlist_id)
        );
      } else {
        alert(data.message || "Failed to remove item");
      }
    } catch (error) {
      console.error("Error removing wishlist item:", error);
      alert("Something went wrong!");
    }
  };

  return (
    <div className="min-h-screen bg-white text-black p-4 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl lg:text-3xl font-bold mb-6">Your Wishlist</h1>

        {items.length === 0 && (
          <p className="text-gray-500 mt-4">Your wishlist is empty.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <ProductCard
              key={item.product_id}
              product={item}
              onWishlistToggle={handleWishlistToggle}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default WishlistPage;

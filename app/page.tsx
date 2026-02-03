"use client";

import React, { useEffect, useState } from "react";
import Banner from "@/components/Banner";
import ProductCard, { Product } from "@/components/Card";
import Categories from "@/components/category";
import Loading from "@/components/Loading";
import ReelShowcase from "@/components/ReelShowcase";
import Footer from "@/components/footer";

// Wishlist item type
interface WishlistItem {
  wishlist_id: number;
  product_id: number;
  name: string;
  price: number;
  slug: string;
  image_url: string | null;
}

const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);


  const reels = [
    { id: 1, url: "https://www.instagram.com/reel/DC_0xm8T0VS/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
    { id: 2, url: "https://www.instagram.com/reel/DIVaksaBWKU/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
    { id: 3, url: "https://www.instagram.com/reel/DE2uQz0TRvV/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
    { id: 4, url: "https://www.instagram.com/reel/DQwdp1biqMB/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==" },
  ];

  useEffect(() => {
    const load = async () => {
      const resProducts = await fetch("/api/products");
      const dataProducts = await resProducts.json();
      const allProducts: Product[] = dataProducts.success ? dataProducts.products : [];

      const resWishlist = await fetch("/api/wishlist");
      const dataWishlist = await resWishlist.json();
      const wishlistItems: WishlistItem[] = dataWishlist.success ? dataWishlist.items : [];

      // Merge wishlist info
      const merged = allProducts.map((p) => {
        const wish = wishlistItems.find((w) => w.product_id === p.product_id);
        return { ...p, wishlist_id: wish?.wishlist_id ?? null };
      });

      setProducts(merged);
    };

    load();
  }, []);

  const handleWishlistToggle = async (product: Product) => {
    if (product.wishlist_id) {
      const res = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wishlist_id: product.wishlist_id }),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) =>
          prev.map((p) => (p.product_id === product.product_id ? { ...p, wishlist_id: null } : p))
        );
      }
    } else {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: product.product_id }),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) =>
          prev.map((p) =>
            p.product_id === product.product_id ? { ...p, wishlist_id: 1 } : p
          )
        );
      }
    }
  };

  return (
    <>
    
    <div className="min-h-screen bg-gray-100 py-4 sm:py-6 md:py-8 px-4 sm:px-4 md:px-6 lg:px-8 text-black">
      <Banner/>
      <Categories />
      

      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-left text-gray-800 mb-3 sm:mb-4 md:mb-6 mt-6 sm:mt-8 md:mt-10">
        Featured 🔥
      </h2>

      {products.length === 0 && <Loading />}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.product_id}
            product={product}
            onWishlistToggle={handleWishlistToggle}
          />
        ))}
      </div>
      

      <div className="mt-10">
      <h2 className="text-xl font-bold mb-4">Customer Review Reels</h2>
      <ReelShowcase reels={reels} />
    </div>
    </div>
    <Footer/>

    </>
  );
};

export default HomePage;
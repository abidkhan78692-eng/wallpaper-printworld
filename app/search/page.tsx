"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard, { Product } from "@/components/Card";

// Separate component that uses useSearchParams
const SearchResults = () => {
  const searchParams = useSearchParams();
  const query = searchParams?.get("q") ?? "";
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!query) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.success) {
          setProducts(data.products);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.error("Search page fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [query]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <p className="text-gray-500 dark:text-gray-300 text-lg">Searching...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-900 px-4 sm:px-6 lg:px-12 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold mb-6 dark:text-white">
        Search Results for <span className="text-blue-600">&quot;{query}&quot;</span>
      </h1>

      {products.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          No products found.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.product_id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

// Main component with Suspense boundary
const SearchPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-96">
          <p className="text-gray-500 dark:text-gray-300 text-lg">Loading...</p>
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
};

export default SearchPage;
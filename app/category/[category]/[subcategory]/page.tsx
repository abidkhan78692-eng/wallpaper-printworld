"use client";

import React, { useEffect, useState } from "react";
import ProductCard, { Product } from "@/components/Card";

interface RouteParams {
  category: string;
  subcategory: string;
}

interface Props {
  params: Promise<RouteParams>;
}

const SubCategoryProductsPage = ({ params }: Props) => {
  const [subcategory, setSubcategory] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const readableTitle = subcategory
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  useEffect(() => {
    const initParams = async () => {
      const resolvedParams = await params;
      setSubcategory(decodeURIComponent(resolvedParams?.subcategory ?? ""));
      
    };
    
    initParams();
  }, [params]);

  useEffect(() => {
    if (!subcategory) return;
    
    const loadProducts = async () => {
      try {
        const res = await fetch(`/api/categories/${subcategory}`, {
          cache: "no-store",
        });

        const data: {
          success: boolean;
          products: Array<{
            images?: { image_url: string }[];
          } & Product>;
        } = await res.json();

        if (data.success) {
          const normalized = data.products.map((p) => ({
            ...p,
            image_url: p.images?.[0]?.image_url || "/placeholder.png",
          }));

          setProducts(normalized);
        }
      } catch (err) {
        console.error("Error fetching subcategory products:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [subcategory]);

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  if (products.length === 0) {
    return (
      <div className="text-center mt-10">
        <h1 className="text-3xl font-bold mb-4">{readableTitle}</h1>
        <p>No products found in this subcategory.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">{readableTitle}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((product) => (
          <ProductCard key={product.product_id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default SubCategoryProductsPage;
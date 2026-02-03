"use client";

import ProductCard, { Product } from "@/components/Card";

export default function ClientSubcategoryPage({
  products,
  readableTitle,
}: {
  products: Product[];
  readableTitle: string;
}) {
  const items = products; // No unused setItems warning

  if (items.length === 0)
    return (
      <div className="text-center mt-10">
        <h1 className="text-3xl font-bold mb-4">{readableTitle}</h1>
        <p>No products found in this subcategory.</p>
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">{readableTitle}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {items.map((product) => (
          <ProductCard key={product.product_id} product={product} />
        ))}
      </div>
    </div>
  );
}

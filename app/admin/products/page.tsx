"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import ProductForm from "@/components/AddProductForm"; 
import type { Product, ProductImage } from "@/types/product"; 

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/admin/products");
      let data = await res.json();
      data = data.map((p: Product & { images: string | ProductImage[] }) => ({
        ...p,
        images: typeof p.images === "string" 
          ? JSON.parse(p.images || "[]") 
          : p.images,
      }));
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
  };

  const handleDelete = async (product_id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    await fetch("/api/admin/products", {
      method: "DELETE",
      body: JSON.stringify({ product_id }),
    });
    fetchProducts();
  };

  const handleEditSuccess = () => {
    fetchProducts();
    setEditingProduct(null);
  };

  const handleEditCancel = () => {
    setEditingProduct(null);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen relative">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        Admin - Manage Products
      </h1>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <div
            key={p.product_id}
            className="bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-200 overflow-hidden transition-all"
          >
            <div className="h-48 w-full bg-gray-200 flex items-center justify-center relative">
              {p.images?.[0]?.url ? (
                <>
                  <Image
                    src={p.images[0].url}
                    alt={p.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  {p.images.length > 1 && (
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                      +{p.images.length - 1} more
                    </div>
                  )}
                </>
              ) : (
                <span className="text-gray-500">No Image</span>
              )}
            </div>

            <div className="p-4">
              <h3 className="font-semibold text-lg">{p.name}</h3>
              <p className="text-gray-600 text-sm line-clamp-2 mb-1">
                {p.description}
              </p>
              <p className="text-gray-800 font-semibold mb-1">₹{p.price}</p>
              <p className="text-gray-500 text-sm">
                Category: {p.category || "N/A"}
              </p>
              {p.moq && <p className="text-gray-500 text-sm">MOQ: {p.moq}</p>}
              {p.input_details && (
                <p className="text-gray-500 text-sm">
                  Input Type: {p.input_details.input_type}
                </p>
              )}
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleEdit(p)}
                  className="flex-1 bg-yellow-500 text-white py-1.5 rounded hover:bg-yellow-600 transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(p.product_id)}
                  className="flex-1 bg-red-500 text-white py-1.5 rounded hover:bg-red-600 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/50 flex  justify-center z-50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl my-8">
            <ProductForm
              mode="edit"
              product={editingProduct}
              onSuccess={handleEditSuccess}
              onCancel={handleEditCancel}
            />
          </div>
        </div>
      )}
    </div>
  );
}
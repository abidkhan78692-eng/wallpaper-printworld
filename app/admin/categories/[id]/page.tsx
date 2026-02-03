"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Category {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  image_url: string;
  display_order: number;
  is_active: boolean;
}

export default function SubCategoryPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const mainCategoryId = Number(id);

  const [mainCategory, setMainCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    image_url: "",
    display_order: 0,
    is_active: true,
    parent_id: mainCategoryId,
  });

  // Load categories
  useEffect(() => {
    const fetchMainCategory = async () => {
      try {
        const res = await fetch(`/api/admin/categories?id=${mainCategoryId}`);
        const data = await res.json();
        if (data.success) setMainCategory(data.category);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchSubCategories = async () => {
      try {
        const res = await fetch(`/api/admin/categories?parent_id=${mainCategoryId}`);
        const data = await res.json();
        if (data.success) setSubcategories(data.categories);
      } catch (err) {
        console.error(err);
        alert("Failed to load subcategories");
      } finally {
        setLoading(false);
      }
    };

    fetchMainCategory();
    fetchSubCategories();
  }, [mainCategoryId]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    try {
      const ext = file.name.split(".").pop();
      const fileName = `subcat-${Date.now()}.${ext}`;
      const filePath = fileName;

      const { error } = await supabase.storage
        .from("printworld-categories")
        .upload(filePath, file);

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from("printworld-categories")
        .getPublicUrl(filePath);

      setFormData((prev) => ({ ...prev, image_url: urlData.publicUrl }));
    } catch (err) {
      console.error(err);
      alert("Image upload failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.image_url) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const method = editingCategory ? "PUT" : "POST";
      const body = editingCategory
        ? { ...formData, id: editingCategory.id }
        : { ...formData, parent_id: mainCategoryId };

      const res = await fetch("/api/admin/categories", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (data.success) {
        alert(editingCategory ? "Updated!" : "Created!");
        setShowModal(false);
        resetForm();

        // Refresh subcategories
        const res2 = await fetch(`/api/admin/categories?parent_id=${mainCategoryId}`);
        const data2 = await res2.json();
        if (data2.success) setSubcategories(data2.categories);
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Save failed");
    }
  };

  const handleEdit = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      image_url: cat.image_url,
      display_order: cat.display_order,
      is_active: cat.is_active,
      parent_id: mainCategoryId,
    });
    setShowModal(true);
  };

  const handleDelete = async (catId: number) => {
    if (!confirm("Delete this subcategory?")) return;

    try {
      const res = await fetch(`/api/admin/categories?id=${catId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (data.success) {
        alert("Deleted!");

        const res2 = await fetch(`/api/admin/categories?parent_id=${mainCategoryId}`);
        const data2 = await res2.json();
        if (data2.success) setSubcategories(data2.categories);
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const toggleActive = async (cat: Category) => {
    try {
      await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: cat.id,
          is_active: !cat.is_active,
        }),
      });

      // Refresh list
      const res = await fetch(`/api/admin/categories?parent_id=${mainCategoryId}`);
      const data = await res.json();
      if (data.success) setSubcategories(data.categories);
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      image_url: "",
      display_order: 0,
      is_active: true,
      parent_id: mainCategoryId,
    });
    setEditingCategory(null);
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            Subcategories of: <span className="text-blue-600">{mainCategory?.name}</span>
          </h1>
          <button
            onClick={() => router.push("/admin/categories")}
            className="mt-2 underline text-gray-600"
          >
            ← Back to Main Categories
          </button>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Add Subcategory
        </button>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subcategories.map((sub) => (
          <div
            key={sub.id}
            className={`border rounded-lg p-4 shadow-sm ${
              !sub.is_active ? "opacity-60 bg-gray-50" : "bg-white"
            }`}
          >
            <div className="relative w-full h-48 mb-4 rounded-lg overflow-hidden">
              <Image src={sub.image_url} alt={sub.name} fill className="object-cover" />
            </div>

            <h3 className="text-lg font-semibold">{sub.name}</h3>
            <p className="text-sm text-gray-600">Order: {sub.display_order}</p>

            <div className="flex gap-2 mt-3">
              <button
                onClick={() => handleEdit(sub)}
                className="flex-1 bg-yellow-500 text-white py-2 rounded hover:bg-yellow-600"
              >
                Edit
              </button>

              <button
                onClick={() => toggleActive(sub)}
                className={`flex-1 py-2 rounded text-white ${
                  sub.is_active ? "bg-gray-600 hover:bg-gray-700" : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {sub.is_active ? "Deactivate" : "Activate"}
              </button>

              <button
                onClick={() => handleDelete(sub.id)}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">
              {editingCategory ? "Edit Subcategory" : "Add New Subcategory"}
            </h2>

            <form onSubmit={handleSubmit}>
              {/* NAME */}
              <label className="block mb-2 text-sm font-medium">Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border rounded px-3 py-2 mb-4"
                required
              />

              {/* IMAGE */}
              <label className="block mb-2 text-sm font-medium">Image *</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full border rounded px-3 py-2"
              />

              {formData.image_url && (
                <div className="relative w-full h-32 mt-3 rounded overflow-hidden">
                  <Image src={formData.image_url} alt="preview" fill className="object-cover" />
                </div>
              )}

              {/* DISPLAY ORDER */}
              <label className="block mt-4 mb-2 text-sm font-medium">Display Order</label>
              <input
                type="number"
                value={formData.display_order}
                onChange={(e) =>
                  setFormData({ ...formData, display_order: parseInt(e.target.value) })
                }
                className="w-full border rounded px-3 py-2"
              />

              {/* ACTIVE */}
              <label className="flex items-center mt-4">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="mr-2"
                />
                Active
              </label>

              {/* BUTTONS */}
              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                >
                  {editingCategory ? "Update" : "Create"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-300 py-2 rounded"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

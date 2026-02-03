"use client";

import React, { useEffect, useState, use } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface Category {
  id: number;
  name: string;
  slug: string;
  image_url: string;
  parent_id: number | null;
}

interface Props {
  params: Promise<{ category: string }>;
}

const CategoryPage: React.FC<Props> = ({ params }) => {
  const { category } = use(params);
  const router = useRouter();

  const [mainCategory, setMainCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const readableCategory = category
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch main category by slug
        const res = await fetch(`/api/categories?slug=${category}`);
        const data = await res.json();

        if (!data.success || !data.category) {
          setLoading(false);
          return;
        }

        setMainCategory(data.category);

        // Get subcategories by parent_id
        const subRes = await fetch(
          `/api/categories?parent_id=${data.category.id}`
        );

        const subData = await subRes.json();

        if (subData.success && subData.categories) {
          setSubcategories(subData.categories);
        }
      } catch (err) {
        console.error("Error loading category:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [category]);

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  if (!mainCategory)
    return (
      <p className="text-center mt-10">
        Category not found.
      </p>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Category Title */}
      <h1 className="text-3xl font-bold mb-8 text-center">{readableCategory}</h1>

      {/* Subcategories */}
      {subcategories.length === 0 ? (
        <p className="text-center text-gray-600">No subcategories available.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {subcategories.map((sub) => (
            <div
              key={sub.id}
              className="cursor-pointer text-center group"
              onClick={() => router.push(`${category}/${sub.name}`)}
            >
              <div className="w-full h-40 rounded-lg overflow-hidden shadow group-hover:scale-105 transition">
                <Image
                  src={sub.image_url}
                  alt={sub.name}
                  width={300}
                  height={300}
                  className="object-cover w-full h-full"
                />
              </div>
              <p className="mt-2 font-medium group-hover:text-blue-600">
                {sub.name}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryPage;

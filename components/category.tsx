"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState, useEffect } from "react";

interface Category {
  id: number;
  name: string;
  slug: string;
  image_url: string;
  parent_id: number | null;
}

interface ApiResponse {
  success: boolean;
  categories: Category[];
}

const Categories = () => {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/categories", { cache: "no-store" });
        const data: ApiResponse = await res.json();

        if (data.success && data.categories) {
          // Ensure only main categories shown (parent_id = null)
          const mainCats = data.categories.filter(c => c.parent_id === null);
          setCategories(mainCats);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleClick = (slug: string) => {
    router.push(`/category/${slug}`);
  };

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12 text-center">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6 sm:mb-8">
          Categories
        </h2>
        <p className="text-base sm:text-lg text-gray-600">Loading...</p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12 text-center">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6 sm:mb-8">
          Categories
        </h2>
        <p className="text-base sm:text-lg text-gray-600">No categories available</p>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12">
      <div className="max-w-7xl mx-auto">
        {/* Responsive Heading */}
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center mb-6 sm:mb-8 lg:mb-10">
          Categories
        </h2>

        {/* Responsive Grid Layout */}
        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4 sm:gap-5 lg:gap-6">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex flex-col items-center cursor-pointer group"
              onClick={() => handleClick(category.slug)}
            >
              {/* Responsive Image Container */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full overflow-hidden mb-2 sm:mb-3 transition-all duration-300 shadow-md hover:shadow-xl group-hover:scale-105 ring-2 ring-gray-100 group-hover:ring-gray-300">
                <Image
                  src={category.image_url}
                  alt={category.name}
                  width={112}
                  height={112}
                  className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-110"
                  unoptimized
                />
              </div>

              {/* Responsive Text */}
              <span className="text-xs sm:text-sm md:text-base font-medium text-gray-700 text-center group-hover:text-black transition-colors duration-200 max-w-full px-1 line-clamp-2">
                {category.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Categories;
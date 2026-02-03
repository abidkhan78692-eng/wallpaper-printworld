"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";

export interface Product {
  product_id: number;
  name: string;
  price: number;
  discount?: number;
  image_url: string | null;
  wishlist_id?: number | null; 
  slug: string;
}

interface ProductCardProps {
  product: Product;
  onWishlistToggle?: (product: Product) => void | Promise<void>;
}

// FIXED: Helper function to get direct Supabase image URLs
function getOptimizedImageUrl(url: string | null): string {
  if (!url) return "/images/placeholder.png";
  
  // If it's not an HTTP URL, assume it's a local path
  if (!url.startsWith("http")) {
    return `/images/${url}`;
  }
  
  // ✅ Convert ALL Supabase URLs to direct object URLs (no render/image)
  if (url.includes("supabase.co/storage")) {
    // Remove /render/image/ if it exists
    let cleanUrl = url.replace("/storage/v1/render/image/public/", "/storage/v1/object/public/");
    
    // Make sure it has the correct format
    if (!cleanUrl.includes("/storage/v1/object/public/")) {
      cleanUrl = cleanUrl.replace("/storage/v1/object/", "/storage/v1/object/public/");
    }
    
    // Remove any query parameters (width, quality, etc.)
    cleanUrl = cleanUrl.split("?")[0];
    
    return cleanUrl;
  }
  
  // Return original URL for other hosts
  return url;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onWishlistToggle }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const discount = product.discount || 0;
  const discountedPrice = discount > 0 ? product.price * (1 - discount) : product.price;

  // Determine heart fill
  const isInWishlist = !!product.wishlist_id;
  const showRedHeart = isInWishlist || (!isInWishlist && isHovered);

  // Optimize image URL
  const imageSrc = imageError 
    ? "/images/placeholder.png"
    : getOptimizedImageUrl(product.image_url);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.preventDefault(); // prevent navigation
    if (onWishlistToggle) onWishlistToggle(product);
  };

  const handleImageError = () => {
    console.error(`Failed to load image: ${product.image_url}`);
    console.error(`Attempted URL: ${imageSrc}`);
    setImageError(true);
  };

  return (
    <Link href={`/products/${product.slug}`} className="block">
      <div className="w-full rounded-lg transition-transform transform hover:scale-105 overflow-hidden cursor-pointer">
        {/* Image Container */}
        <div className="relative">
          
          <div className="relative w-full aspect-square sm:aspect-[4/5] md:aspect-square bg-gray-100">
            {!imageError ? (
              <Image
                src={imageSrc}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 50vw,
                       (max-width: 768px) 33vw,
                       (max-width: 1024px) 25vw,
                       20vw"
                className="object-cover rounded-lg sm:rounded-xl"
                loading="lazy"
                onError={handleImageError}
                unoptimized={imageSrc.includes('supabase.co')} // ✅ Skip Next.js optimization for Supabase
                placeholder="blur"
                blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8HwQACfsD/q2xIhAAAAAASUVORK5CYII="
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg sm:rounded-xl">
                <span className="text-gray-400 text-xs sm:text-sm">Image unavailable</span>
              </div>
            )}
          </div>

          {/* Heart Icon */}
          <div
            className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 md:bottom-3 md:right-3 text-base sm:text-lg md:text-xl cursor-pointer transition-colors p-1.5 sm:p-2 rounded-full bg-white shadow-md hover:shadow-lg"
            onClick={handleHeartClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {showRedHeart ? (
              <AiFillHeart className="text-red-500" />
            ) : (
              <AiOutlineHeart className="text-gray-800 dark:text-gray-200" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-2 sm:p-3 md:p-4 space-y-1">
          <h2 className="text-gray-900 font-semibold text-sm sm:text-base md:text-lg line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem]">
            {product.name}
          </h2>
          {discount > 0 && (
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-green-600">
              <span className="px-2 py-0.5 bg-red-500 rounded-full text-white">{Math.round(discount * 100)}% OFF</span>
            </div>
          )}
          <div className="flex  items-center ">
            {discount > 0 && (
              <span className="text-xs sm:text-sm text-gray-500 line-through mr-3">
                ₹{product.price.toLocaleString()}
              </span>
            )}
            <span className="text-gray-900 font-bold text-sm sm:text-base md:text-lg">
              ₹{discountedPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })} onwards
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
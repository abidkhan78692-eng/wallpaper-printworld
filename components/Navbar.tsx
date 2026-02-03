"use client";
import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import LoginButton from "./Loginbutton";
import { RiHeartLine, RiShoppingBag4Line, RiSearchLine } from "react-icons/ri";
import { useRouter } from "next/navigation";

type UserType = {
  id: number;
  name: string | null;
  email: string | null;
  image_url: string | null;
  role: "user" | "admin";
};

type Product = {
  product_id: number;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
};

const Navbar = () => {
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.success && data.user) {
          setUser({
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            image_url: data.user.image_url,
            role: data.user.role,
          });
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Live search with debounce
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (searchTerm.trim() === "") {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    console.log("Searching for:", searchTerm); // Debug log

    debounceTimer.current = setTimeout(async () => {
      setSearchLoading(true);
      setShowDropdown(true); // Show dropdown immediately
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);
        console.log("Response status:", res.status); // Debug log
        const data = await res.json();
        console.log("Search results:", data); // Debug log
        if (data.success) {
          setSearchResults(data.products);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error("Search failed:", err);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 300); // 300ms debounce

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [searchTerm]);

  const handleProfileClick = () => {
    if (!user) router.push("/login");
    else if (user.role === "admin") router.push("/admin");
    else router.push("/profile");
  };

  const getDefaultImageUrl = (name: string | null) => {
    const encodedName = (name || "User").replace(/\s+/g, "+");
    return `https://ui-avatars.com/api/?name=${encodedName}&background=random`;
  };

  const displayImageUrl =
    user?.image_url && !imageError
      ? user.image_url
      : getDefaultImageUrl(user?.name || null);

  const handleProductClick = (slug: string) => {
    setSearchTerm("");
    setShowDropdown(false);
    router.push(`/products/${slug}`);
  };

  const handleSearchSubmit = (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    if (searchTerm.trim() !== "") {
      setShowDropdown(false);
      router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
      setSearchTerm("");
    }
  };

  return (
    <nav className="w-full bg-white dark:bg-zinc-900 border-b border-gray-300 dark:border-neutral-800 px-3 sm:px-6 lg:px-8 py-3 flex items-center justify-between text-[16px] sm:text-[17px] font-medium">
      {/* Left side: Logo */}
      <div className="flex items-center">
        <Link href="/">
          <div className="relative w-32 h-14 sm:w-40 sm:h-20">
            <Image
              src="/a_PrintWorldLgo.webp"
              alt="Logo"
              fill
              unoptimized
              priority
              className="object-contain"
            />
          </div>
        </Link>
      </div>

      {/* Center: Search Bar with Dropdown */}
      <div className="relative w-1/2 hidden sm:flex justify-center" ref={searchRef}>
        <div className="relative w-full max-w-md">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSearchSubmit(e);
              }
            }}
            className="w-full px-4 py-2 border border-gray-800 rounded-full text-base focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:border-black dark:text-white"
          />
          <button onClick={handleSearchSubmit}>
            <RiSearchLine className="absolute right-3 top-2.5 text-gray-500 cursor-pointer" />
          </button>
        </div>

        {/* Dropdown Results */}
        {showDropdown && (
          <div className="absolute top-full mt-2 w-full max-w-md bg-white dark:bg-zinc-800 border border-gray-300 dark:border-neutral-700 rounded-lg shadow-lg max-h-96 overflow-y-auto z-50">
            {searchLoading ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                Searching...
              </div>
            ) : searchResults.length === 0 ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                No products found
              </div>
            ) : (
              <div className="py-2">
                {searchResults.map((product) => (
                  <div
                    key={product.product_id}
                    onClick={() => handleProductClick(product.slug)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-zinc-700 cursor-pointer transition-colors"
                  >
                    <div className="relative w-12 h-12 flex-shrink-0">
                      <Image
                        src={product.image_url || "/placeholder.png"}
                        alt={product.name}
                        fill
                        className="object-cover rounded"
                        unoptimized
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {product.name}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        ₹{Number(product.price).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right side: Wishlist, Cart, Profile */}
      <div className="flex items-center gap-4 sm:gap-6 text-gray-800 dark:text-gray-200">
        <Link href="/wishlist">
          <RiHeartLine size={24} />
        </Link>
        <Link href="/cart">
          <RiShoppingBag4Line size={24} />
        </Link>

        <div
          onClick={handleProfileClick}
          className="flex items-center gap-2 cursor-pointer"
        >
          {user?.name && (
            <span className="hidden md:inline font-semibold text-[15px] sm:text-[16px]">
              {user.name}
            </span>
          )}
          {user && (
            <Image
              src={displayImageUrl}
              alt={user.name || "User"}
              width={38}
              height={38}
              className="rounded-full border border-gray-400 w-9 h-9"
              onError={() => setImageError(true)}
              unoptimized
            />
          )}
          {!user && !loading && <LoginButton />}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
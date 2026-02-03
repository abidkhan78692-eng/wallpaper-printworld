"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import LogoutButton from "@/components/Logout";
import { BsBoxSeam, BsCart, BsHeart } from "react-icons/bs";

interface User {
  id: number;
  name: string;
  email: string;
  number: string | null;
  image_url: string;
  totalOrders: number | null;
  totalWishlist: number | null;
  totalCart?: number | null;
}

export default function UserProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [mobile, setMobile] = useState("");

  // Fetch user info
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.success) {
          setUser(data.user);
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // Save number
  const handleAddMobile = async () => {
    if (!mobile) return;
    setUpdating(true);
    try {
      const res = await fetch("/api/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: mobile }),
      });
      const data = await res.json();
      if (data.success) setUser(data.user);
    } catch (err) {
      console.error("Error updating number:", err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <p className="text-center mt-10 text-lg font-semibold">
        Loading profile...
      </p>
    );
  if (!user)
    return (
      <p className="text-center mt-10 text-lg font-semibold">No user found.</p>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 ">
      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-lg p-3 flex flex-col md:flex-row items-center gap-6 mb-10">
        <div className="w-22 h-22 relative rounded-full overflow-hidden border-2 border-gray-200">
          <Image
            src={user.image_url || "/placeholder.png"}
            alt="Profile Picture"
            fill
            className="object-cover"
          />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-2xl font-bold text-gray-800">
            {user.name ?? "Unnamed User"}
          </h2>
          <p className="text-gray-600">{user.email ?? "No email available"}</p>

          {user.number ? (
            <p className="mt-2 text-gray-800">
              Mobile: <span className="font-medium">{user.number}</span>
            </p>
          ) : (
            <div className="mt-3 flex flex-col items-center md:items-start gap-2">
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="border rounded-lg px-4 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Enter your mobile number"
              />
              <button
                onClick={handleAddMobile}
                disabled={updating}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg shadow-md transition"
              >
                {updating ? "Saving..." : "Save Mobile Number"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-10">
        <Link
          href="/orders"
          className="bg-gray-100 rounded-xl shadow hover:shadow-lg transition p-6 flex flex-col items-center justify-center gap-3"
        >
          <div className="flex  items-center justify-center gap-2"><BsBoxSeam className="text-1xl " />
          <h3 className="text-lg font-semibold text-gray-700">Orders</h3></div>
          
          <p className="text-xl font-bold text-gray-900">
            {user.totalOrders ?? 0}
          </p>
        </Link>

        <Link
          href="/cart"
          className="bg-gray-100 rounded-xl shadow hover:shadow-lg transition p-6 flex flex-col items-center justify-center gap-3"
        >
         <div className="flex  items-center justify-center gap-2"> <BsCart className="text-1xl " />
          <h3 className="text-lg font-semibold text-gray-700">Cart</h3> </div>
          <p className="text-xl font-bold text-gray-900">
            {user.totalCart ?? 0}
          </p>
        </Link>

        <Link
          href="/wishlist"
          className="bg-gray-100 rounded-xl shadow hover:shadow-lg transition p-6 flex flex-col items-center justify-center gap-2"
        >
         <div className="flex  items-center justify-center gap-3"> <BsHeart className="text-1xl " />
          <h3 className="text-lg font-semibold text-gray-700">Wishlist</h3></div>
          <p className="text-xl font-bold text-gray-900">
            {user.totalWishlist ?? 0}
          </p>
        </Link>
      </div>

      {/* Logout */}
      <div className="">
        <LogoutButton />
      </div>
    </div>
  );
}

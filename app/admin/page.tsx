"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import UserProfileOnly from "@/components/UserInfo";
import StatsGrid from "@/components/stats";
import AddProductForm from "@/components/AddProductForm";

interface Stats {
  users: number;
  products: number;
  orders: number;
  totalSales: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    async function fetchStats() {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      setStats(data);
    }
    fetchStats();
  }, []);

  if (!stats)
    return (
      <div className="p-6 text-center text-gray-600 text-lg">
        Loading dashboard...
      </div>
    );

  return (
    <div className="w-full min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-10 w-full bg-gradient-to-br min-h-screen">
        <UserProfileOnly />
        
        <StatsGrid stats={stats} />

        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => router.push("/admin/categories")}
            className="px-4 py-2 border border-black text-black bg-white hover:bg-black hover:text-white transition duration-200"
          >
            Manage Categories
          </button>

          <button
            onClick={() => router.push("/admin/banners")}
            className="px-4 py-2 border border-black text-black bg-white hover:bg-black hover:text-white transition duration-200"
          >
            Manage Banners
          </button>

          <button
            onClick={() => router.push("/admin/coupons")}
            className="px-4 py-2 border border-black text-black bg-white hover:bg-black hover:text-white transition duration-200"
          >
            Manage Coupons
          </button>
        </div>

        <AddProductForm  mode="add"/>
      </div>
    </div>
  );
}

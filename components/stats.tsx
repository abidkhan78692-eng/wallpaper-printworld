import React from "react";
import Link from "next/link";

interface Stat {
  title: string;
  value: number;
  href: string;
}

interface StatsGridProps {
  stats: {
    users: number;
    products: number;
    orders: number;
    totalSales: number;
  };
}

export default function StatsGrid({ stats }: StatsGridProps) {
  const statItems: Stat[] = [
    { title: "Total Users", value: stats.users, href: "/admin/" },
    { title: "Total Products", value: stats.products, href: "/admin/products" },
    { title: "Total Orders", value: stats.orders, href: "/admin/orders" },
    { title: "Total Sales", value: stats.totalSales, href: "/admin/sales" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
      {statItems.map((stat) => (
        <Link key={stat.title} href={stat.href} className="block">
          <div className="bg-white backdrop-blur-lg shadow-lg rounded-xl p-6 flex flex-col items-center justify-center hover:shadow-2xl transition transform hover:-translate-y-1 cursor-pointer">
            <h2 className="text-lg font-medium text-gray-600">{stat.title}</h2>
            <p className="text-3xl font-extrabold mt-2 text-gray-900">
              {stat.title === "Total Sales" ? "₹ " : ""}
              {stat.value}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
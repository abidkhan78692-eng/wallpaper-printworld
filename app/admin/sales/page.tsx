"use client";

import React, { useEffect, useState } from "react";

interface Order {
  order_id: number;
  user_id: number;
  total_amount: number;
  status: string;
  created_at: string;
  shipping_address: Record<string, string>;
}

export default function SalesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalSales, setTotalSales] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchOrders = async () => {
    try {
      const params = new URLSearchParams();
      if (startDate && endDate) {
        params.set("start", startDate + " 00:00:00");
        params.set("end", endDate + " 23:59:59");
      }
      const res = await fetch(`/api/admin/salesanalytics?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
        setTotalOrders(data.totalOrders);
        setTotalSales(data.totalSales);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrders();
  });

  const handleFilter = () => {
    fetchOrders();
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Sales Analytics</h1>

      {/* Summary Cards */}
      <div className="flex flex-wrap gap-6 mb-8">
        <div className="flex-1 min-w-[200px] p-6 bg-white rounded-xl shadow hover:shadow-lg transition-shadow duration-300">
          <h2 className="text-lg font-semibold text-gray-600 mb-2">Total Orders</h2>
          <p className="text-2xl font-bold text-gray-800">{totalOrders}</p>
        </div>
        <div className="flex-1 min-w-[200px] p-6 bg-white rounded-xl shadow hover:shadow-lg transition-shadow duration-300">
          <h2 className="text-lg font-semibold text-gray-600 mb-2">Total Sales</h2>
          <p className="text-2xl font-bold text-green-600">₹{totalSales.toFixed(2)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-4 mb-6 bg-white p-4 rounded-xl shadow">
        <div>
          <label className="block text-gray-600 mb-1 font-medium">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <div>
          <label className="block text-gray-600 mb-1 font-medium">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <button
          onClick={handleFilter}
          className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-300 font-medium"
        >
          Filter
        </button>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="min-w-full border-collapse table-auto">
          <thead className="bg-blue-50">
            <tr>
              <th className="border px-4 py-2 text-left text-gray-600">Order ID</th>
              <th className="border px-4 py-2 text-left text-gray-600">User ID</th>
              <th className="border px-4 py-2 text-left text-gray-600">Total Amount</th>
              <th className="border px-4 py-2 text-left text-gray-600">Status</th>
              <th className="border px-4 py-2 text-left text-gray-600">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  No orders found
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.order_id}
                  className="hover:bg-gray-50 transition-colors duration-200"
                >
                  <td className="border px-4 py-2">{order.order_id}</td>
                  <td className="border px-4 py-2">{order.user_id}</td>
                  <td className="border px-4 py-2 text-green-600 font-medium">
                    ₹{order.total_amount.toFixed(2)}
                  </td>
                  <td className="border px-4 py-2 capitalize">{order.status}</td>
                  <td className="border px-4 py-2">{order.created_at}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

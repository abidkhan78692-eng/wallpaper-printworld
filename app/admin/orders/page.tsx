"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import DownloadInvoiceButton from "@/components/DownloadInvoiceButton";
import Link from "next/link";

interface OrderItem {
  product_id: number;
  name: string;
  quantity: number;
  price: number;
  slug: string;
  image_url: string | null;
}

interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

interface Order {
  orderId: number;
  userId: number;
  totalAmount: number;
  status: string;
  createdAt: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
}

const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [sortOption, setSortOption] = useState<string>("dateDesc");
  const [searchTerm, setSearchTerm] = useState("");
  const [showTodayOnly, setShowTodayOnly] = useState(false); // ✅ NEW filter

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/admin/order");
        const data = await res.json();
        if (data.success) setOrders(data.orders);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const updateStatus = async (orderId: number, status: string) => {
    setUpdating(orderId);
    try {
      const res = await fetch("/api/admin/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) =>
          prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
        );
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdating(null);
    }
  };

  const handleCheckboxChange = (status: string) => {
    setStatusFilter((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  // ✅ Helper: check if an order is placed today
  const isToday = (dateString: string) => {
    const today = new Date();
    const date = new Date(dateString);
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  // ✅ Filter, sort, and search logic
  const filteredOrders = orders
    .filter((o) =>
      statusFilter.length > 0 ? statusFilter.includes(o.status) : true
    )
    .filter((o) =>
      searchTerm
        ? o.orderId.toString().includes(searchTerm) ||
          o.shippingAddress.fullName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          o.shippingAddress.email
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        : true
    )
    .filter((o) => (showTodayOnly ? isToday(o.createdAt) : true)) // ✅ Today's filter
    .sort((a, b) => {
      if (sortOption === "dateAsc")
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortOption === "dateDesc")
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortOption === "amountAsc") return a.totalAmount - b.totalAmount;
      if (sortOption === "amountDesc") return b.totalAmount - a.totalAmount;
      return 0;
    });

  if (loading)
    return (
      <p className="text-center mt-20 text-lg font-semibold">
        Loading orders...
      </p>
    );

  if (orders.length === 0)
    return (
      <p className="text-center mt-20 text-lg font-semibold">
        No orders found.
      </p>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
        Admin Orders
      </h1>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        {/* Search */}
        <input
          type="text"
          placeholder="Search by Order ID, Name, or Email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-1/3 border px-4 py-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* Status checkboxes */}
        <div className="flex flex-wrap gap-2">
          {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map(
            (status) => (
              <label key={status} className="flex items-center space-x-1">
                <input
                  type="checkbox"
                  checked={statusFilter.includes(status)}
                  onChange={() => handleCheckboxChange(status)}
                  className="form-checkbox h-4 w-4 text-blue-600"
                />
                <span className="text-gray-700 font-medium">{status}</span>
              </label>
            )
          )}
        </div>

        {/* Sort dropdown */}
        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          className="border px-3 py-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="dateDesc">Date: Newest</option>
          <option value="dateAsc">Date: Oldest</option>
          <option value="amountDesc">Amount: High → Low</option>
          <option value="amountAsc">Amount: Low → High</option>
        </select>
      </div>

      {/* ✅ Today's Orders toggle */}
      <div className="mb-6 flex items-center space-x-2">
        <input
          type="checkbox"
          id="todayOrders"
          checked={showTodayOnly}
          onChange={(e) => setShowTodayOnly(e.target.checked)}
          className="h-4 w-4 text-blue-600"
        />
        <label htmlFor="todayOrders" className="text-gray-800 font-medium">
          Show Today&apos;s Orders Only
        </label>
      </div>

      {/* Orders */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <p className="text-center text-gray-500">No matching orders found.</p>
        ) : (
          filteredOrders.map((order, index) => (
            <div
              key={order.orderId}
              className={`p-6 rounded-xl shadow-md flex flex-col space-y-4 border-l-4 ${
                index % 2 === 0
                  ? "bg-white border-blue-400"
                  : "bg-white border-green-400"
              }`}
            >
              {/* Header */}
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">
                  Order #{order.orderId}
                </h2>

                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order.orderId, e.target.value)}
                  disabled={updating === order.orderId}
                  className="border px-3 py-1 rounded-lg bg-white shadow-sm"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              {/* Shipping & Total */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-1 text-gray-700">
                    Shipping Address
                  </h3>
                  <p>{order.shippingAddress.fullName}</p>
                  <p>
                    {order.shippingAddress.email} | {order.shippingAddress.phone}
                  </p>
                  <p>
                    {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
                    {order.shippingAddress.state} - {order.shippingAddress.pincode},{" "}
                    {order.shippingAddress.country}
                  </p>
                </div>
                <div className="text-right md:text-left">
                  <p className="font-semibold text-gray-700">Total Amount:</p>
                  <p className="text-lg font-bold text-gray-900">
                    ₹ {order.totalAmount.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500">
                    Placed on: {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold mb-2 text-gray-700">Items</h3>
                <div className="divide-y divide-gray-300">
                  {order.items.map((item) => (
                    <Link
                      key={item.product_id}
                      href={`/products/${item.slug}`}
                      className="flex items-center py-2 space-x-4 hover:bg-gray-50 rounded-lg transition"
                    >
                      {item.image_url && (
                        <Image
                          src={item.image_url}
                          alt={item.name || "Product Image"}
                          width={60}
                          height={60}
                          className="rounded-lg object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-sm text-gray-500">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        ₹ {item.price.toFixed(2)}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <DownloadInvoiceButton orderId={order.orderId} className="mt-6" />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminOrdersPage;

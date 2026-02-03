"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type OrderItem = {
  product_id: number;
  name: string;
  price: string;
  quantity: number;
  image_url: string | null;
  user_input: string | null;
  input_details: string | null;
};

type ShippingAddress = {
  fullName?: string;
  email?: string;
  phone?: string;
  street?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
};

type Order = {
  order_id: number;
  user_id: number;
  total_amount: string;
  status: string;
  created_at: string;
  shipping_address: string | ShippingAddress;
  items: OrderItem[];
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/order");
        const data = await res.json();
        if (data.success) setOrders(data.orders);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const formatUserInputDetails = (item: OrderItem): string | null => {
    if (!item.user_input) return null;

    try {
      const userInput = JSON.parse(item.user_input);
      const inputDetails = item.input_details ? JSON.parse(item.input_details) : null;
      const type = inputDetails?.input_type;

      switch (type) {
        case "single_choice":
          return userInput.label ? `Selected: ${userInput.label} (₹${userInput.price})` : null;

        case "width_height":
          return userInput.width && userInput.height
            ? `Dimensions: ${userInput.width} × ${userInput.height}`
            : null;

        case "choice":
          return Array.isArray(userInput.selected)
            ? `Selected: ${userInput.selected.join(", ")}`
            : null;

        case "dropdown":
          return Array.isArray(userInput.selected)
            ? `Selected: ${userInput.selected[0]}`
            : null;

        case "normal":
          return userInput.text ? `Text: ${userInput.text}` : null;

        case "image_description":
          const info = [];
          if (userInput.image) info.push("Image uploaded");
          if (userInput.description) info.push(`Description: ${userInput.description}`);
          return info.join(", ");

        default:
          return null;
      }
    } catch {
      return null;
    }
  };

  if (loading) return <div className="p-6 text-lg">Loading orders...</div>;
  if (orders.length === 0) return <div className="p-6 text-lg">No orders found.</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      <div className="space-y-6">
        {orders.map((order) => (
          <Link key={order.order_id} href={`/orders/${order.order_id}`}>
            <div className="border rounded-lg shadow-sm bg-white p-4 hover:shadow-md transition">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <p className="font-semibold">Order #{order.order_id}</p>
                  <p className="text-sm text-gray-500">
                    Placed on {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 text-sm rounded-full ${
                    order.status === "Delivered"
                      ? "bg-green-100 text-green-700"
                      : order.status === "Pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.product_id}-${index}`}
                    className="flex gap-4 items-start border-b pb-4 last:border-none"
                  >
                    <div className="w-20 h-20 relative">
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.name}
                          fill
                          className="object-cover rounded-md"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 rounded-md flex items-center justify-center text-xs text-gray-400">
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>

                      {formatUserInputDetails(item) && (
                        <div className="mt-2 text-xs text-gray-600 bg-blue-50 p-2 rounded border border-blue-200">
                          <span className="font-semibold">Customization:</span>{" "}
                          {formatUserInputDetails(item)}
                        </div>
                      )}
                    </div>

                    <p className="font-semibold">₹{item.price}</p>
                  </div>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";

type OrderItem = {
  product_id: number;
  name: string;
  price: number;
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
  total_amount: number;
  status: string;
  created_at: string;
  shipping_address: ShippingAddress;
  items: OrderItem[];
};

// ⭐ Extract both TEXT and IMAGE from customization
function getCustomization(item: OrderItem) {
  if (!item.user_input) return { text: null, image: null };

  try {
    const userInput = JSON.parse(item.user_input);
    const inputDetails = item.input_details ? JSON.parse(item.input_details) : null;
    const type = inputDetails?.input_type;

    switch (type) {
      case "single_choice":
        return {
          text: userInput.label
            ? `Selected: ${userInput.label} (₹${userInput.price})`
            : null,
          image: null,
        };

      case "width_height":
        return {
          text:
            userInput.width && userInput.height
              ? `Dimensions: ${userInput.width} × ${userInput.height}`
              : null,
          image: null,
        };

      case "choice":
        return {
          text: Array.isArray(userInput.selected)
            ? `Selected: ${userInput.selected.join(", ")}`
            : null,
          image: null,
        };

      case "dropdown":
        return {
          text: Array.isArray(userInput.selected)
            ? `Selected: ${userInput.selected[0]}`
            : null,
          image: null,
        };

      case "normal":
        return {
          text: userInput.text || null,
          image: null,
        };

      case "image_description":
        return {
          text: userInput.description || null,
          image: userInput.image || null, // ⭐ USER-UPLOADED IMAGE HERE
        };

      default:
        return { text: null, image: null };
    }
  } catch {
    return { text: null, image: null };
  }
}

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params?.orderId as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/order/${orderId}`);
        const data = await res.json();
        if (data.success) setOrder(data.order);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) return <div className="p-6 text-lg">Loading order details...</div>;
  if (!order) return <div className="p-6 text-lg">Order not found.</div>;

  const address = order.shipping_address;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* HEADER */}
      <div className="bg-white rounded-xl shadow p-6">
        <h1 className="text-2xl font-bold">Order #{order.order_id}</h1>
        <p className="text-gray-600 mt-1">
          Placed on:{" "}
          <span className="font-medium">
            {new Date(order.created_at).toLocaleDateString()}
          </span>
        </p>

        <div className="mt-4 inline-block px-4 py-1 text-sm rounded-full bg-blue-100 text-blue-700 font-medium">
          {order.status}
        </div>
      </div>

      {/* ITEMS */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Items in this order</h2>

        <div className="space-y-5">
          {order.items.map((item) => {
            const custom = getCustomization(item);

            return (
              <div
                key={item.product_id}
                className="gap-4 border-b pb-4 last:border-none"
              >
                <div className="flex gap-4 border-b pb-4 last:border-none">
                {/* PRODUCT IMAGE */}
                <div className="w-24 h-24 relative">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      className="object-cover rounded-md"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 rounded-md flex items-center justify-center text-xs text-gray-500">
                      No Image
                    </div>
                  )}
                </div>

                {/* DETAILS */}
                <div className="flex-1">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>

                  {/* ⭐ CUSTOMIZATION BLOCK */}
                 
                </div>
                

                {/* PRICE */}
                <p className="font-semibold text-gray-800">₹{item.price}</p>
                </div>
                 {(custom.text || custom.image) && (
                    <div className="mt-2  p-2 border border-black rounded-xl space-y-2">
                      {custom.text && (
                        <p className="text-xs text-gray-700 flex flex-col">
                          <span className="font-semibold text-xl">Customization </span>
                          desc : {custom.text} <br />
                          Image :
                        </p>
                      )}

                      {custom.image && (
                        <div className="w-24 h-24 relative rounded overflow-hidden border">
                          <Image
                            src={custom.image}
                            alt="User Uploaded"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  )}
              </div>
              
            );
          })}
        </div>
      </div>

      {/* SHIPPING */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Shipping Address</h2>

        <div className="text-gray-700 space-y-1">
          {address.fullName && <p className="font-medium">{address.fullName}</p>}
          {address.phone && <p>📞 {address.phone}</p>}
          {address.email && <p>✉️ {address.email}</p>}
          <p>
            {address.street && `${address.street}, `}
            {address.city}, {address.state} - {address.pincode}
          </p>
        </div>
      </div>

      {/* TOTAL */}
      <div className="bg-white rounded-xl shadow p-6 flex justify-between items-center">
        <p className="text-lg font-medium">Total Amount</p>
        <p className="text-2xl font-bold text-green-600">₹{order.total_amount}</p>
      </div>

      <div className="text-center">
        <button
          onClick={() => window.open(`/api/invoice/${order.order_id}`, "_blank")}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
        >
          Download Invoice
        </button>
      </div>
    </div>
  );
}

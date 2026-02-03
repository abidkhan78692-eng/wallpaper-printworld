"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

interface OrderItem {
  product_id: number;
  name: string;
  quantity: number;
  price: number;
  gst: number;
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
  totalAmount: number;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  status: string;
}

const OrderSuccessPage: React.FC = () => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch("/api/order/last"); // Fetch last order from backend
        const data = await res.json();
        if (data.success) {
          setOrder(data.order);
        }
      } catch (err) {
        console.error("Failed to fetch order:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, []);

  if (loading)
    return <p className="text-center mt-20 text-lg font-semibold">Loading order details...</p>;

  if (!order)
    return <p className="text-center mt-20 text-lg font-semibold">No order found.</p>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      {/* Green check GIF */}
      <div className="w-32 h-32 mb-4">
        <Image
          src="/success.gif" // Add GIF in public folder
          alt="Order Success"
          width={128}
          height={128}
        />
      </div>

      <h1 className="text-3xl font-bold text-green-600 mb-6">Order Placed Successfully!</h1>

      {/* Order summary */}
      <div className="w-full max-w-3xl bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Order Details (#{order.orderId})</h2>

        {/* Shipping address */}
        <div className="mb-4">
          <h3 className="font-semibold mb-1">Shipping Address</h3>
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

        {/* Items */}
        <div className="mb-4">
          <h3 className="font-semibold mb-1">Items</h3>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div key={item.product_id} className="flex justify-between border-b pb-1">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>₹ {item.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Total */}
        <div className="flex justify-between font-semibold text-lg mt-4 border-t pt-2">
          <span>Total</span>
          <span>₹ {order.totalAmount.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;

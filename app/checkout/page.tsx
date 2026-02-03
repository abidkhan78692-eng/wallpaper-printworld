"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface CartItem {
  cart_id: number;
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  image_url: string | null;
  gst: number;
  user_input: string | null;
  input_details: string | null;
}

interface ShippingAddress {
  email: string;
  phone: string;
  fullName: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: { color: string };
  handler: (response: RazorpayResponse) => Promise<void>;
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open: () => void };
  }
}

const CheckoutPage: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    email: "",
    phone: "",
    fullName: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  const router = useRouter();
  

  // Fetch cart items
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await fetch("/api/cart", { cache: "no-store" });
        const data = await res.json();
        if (data.success) setCartItems(data.items);
      } catch (err) {
        console.error("Error fetching cart:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, []);

  // Calculate subtotal, GST, total
  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const gst = cartItems.reduce(
    (acc, item) => acc + (item.price * item.quantity * item.gst) / 100,
    0
  );
  const total = Math.round(subtotal + gst);

  // Format user input details for display
  const formatUserInputDetails = (item: CartItem): string | null => {
    if (!item.user_input) return null;

    try {
      const userInput = JSON.parse(item.user_input);
      const inputDetails = item.input_details ? JSON.parse(item.input_details) : null;
      const inputType = inputDetails?.input_type;

      if (!inputType) return null;

      switch (inputType) {
        case "single_choice": {
          if (userInput.label && userInput.price !== undefined) {
            return `Selected: ${userInput.label} (₹${userInput.price})`;
          }
          return null;
        }

        case "width_height": {
          if (userInput.width && userInput.height) {
            return `Dimensions: ${userInput.width} × ${userInput.height}`;
          }
          return null;
        }

        case "choice": {
          if (Array.isArray(userInput.selected) && userInput.selected.length > 0) {
            return `Selected: ${userInput.selected.join(", ")}`;
          }
          return null;
        }

        case "dropdown": {
          if (Array.isArray(userInput.selected) && userInput.selected.length > 0) {
            return `Selected: ${userInput.selected[0]}`;
          }
          return null;
        }

        case "normal": {
          if (userInput.text && userInput.text.trim()) {
            return `Text: ${userInput.text}`;
          }
          return null;
        }

        case "image_description": {
          const parts: string[] = [];
          if (userInput.image) {
            parts.push("Image uploaded");
          }
          if (userInput.description && userInput.description.trim()) {
            parts.push(`Description: ${userInput.description}`);
          }
          return parts.length > 0 ? parts.join(", ") : null;
        }

        default:
          return null;
      }
    } catch (error) {
      console.error("Error parsing user input:", error);
      return null;
    }
  };

  // Handle form changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Razorpay payment
  const handlePayNow = async () => {
    if (
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.email
    ) {
      alert("Please fill all required billing details");
      return;
    }

    if (processing) return;
    setProcessing(true);

    try {
      // 1️⃣ Create Razorpay order
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total }),
      });
      const orderData: {
        orderId: string;
        amount: number;
        currency: string;
      } = await orderRes.json();
      
      if (!orderData.orderId) {
        throw new Error("Order creation failed");
      }

      // 2️⃣ Razorpay checkout
      const options: RazorpayOptions = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Print World",
        description: "Order Payment",
        order_id: orderData.orderId,
        prefill: {
          name: shippingAddress.fullName,
          email: shippingAddress.email,
          contact: shippingAddress.phone,
        },
        theme: { color: "#22c55e" },
        handler: async (response: RazorpayResponse) => {
          try {
            // 3️⃣ Verify payment AND create order (server-side)
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                shippingAddress, // ✅ Pass shipping address to server
                amount: Math.round(total) // ✅ Pass amount for logging
              }),
            });
            
            const verifyData: { 
              success: boolean; 
              orderId?: number;
              message?: string;
            } = await verifyRes.json();

            if (!verifyData.success) {
              throw new Error(verifyData.message || "Payment verification failed");
            }

            // ✅ Success! Order has been created on server
            setCartItems([]);
            // Redirect immediately to order success page
            router.push("/order-success");
            
          } catch (err) {
            console.error("Verification error:", err);
            alert("Payment successful but order creation failed. Please contact support with your payment ID: " + response.razorpay_payment_id);
          } finally {
            setProcessing(false);
          }
        },
      };

      const razor = new window.Razorpay(options);
      razor.open();
      
    } catch (err) {
      console.error("Payment initiation error:", err);
      alert("Failed to initiate payment. Please try again.");
      setProcessing(false);
    }
  };

  if (loading)
    return <p className="text-center mt-20">Loading your cart...</p>;

  return (
    <div className="min-h-screen bg-white text-black p-4 lg:p-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Billing Form */}
        <div>
          <h1 className="text-2xl font-bold mb-6">Billing Details</h1>
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            {(
              [
                { name: "email", placeholder: "Email *", type: "email" },
                { name: "phone", placeholder: "Mobile Number *", type: "tel" },
                { name: "fullName", placeholder: "Full Name *", type: "text" },
                { name: "street", placeholder: "Street / Plot / Colony *", type: "text" },
                { name: "city", placeholder: "City *", type: "text" },
                { name: "state", placeholder: "State *", type: "text" },
                { name: "pincode", placeholder: "PIN Code *", type: "text" },
                { name: "country", placeholder: "Country", type: "text" },
              ] as const
            ).map((field) => (
              <input
                key={field.name}
                type={field.type}
                name={field.name}
                value={shippingAddress[field.name as keyof ShippingAddress]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="w-full border rounded-lg px-4 py-2"
                required={field.placeholder.includes("*")}
              />
            ))}
          </form>
        </div>

        {/* Order Summary */}
        <div className="border rounded-lg p-6 shadow-md bg-gray-50">
          <h2 className="text-xl font-semibold mb-4">Your Order</h2>

          {cartItems.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <div className="space-y-4">
              <div className="mt-6 space-y-2 border-t pt-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>GST</span>
                  <span>₹ {gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>₹ {total.toFixed(2)}</span>
                </div>
              </div>

              <button
                className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handlePayNow}
                disabled={processing}
              >
                {processing ? "Processing..." : "Pay Now"}
              </button>

              <h2 className="text-xl font-semibold mb-10 mt-5">Order Details</h2>
          
              {cartItems.map((item) => (
                <div
                  key={item.cart_id}
                  className="flex justify-between items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16">
                      <Image
                        src={item.image_url || "/placeholder.png"}
                        alt={item.name}
                        fill
                        className="object-cover rounded-md"
                      />
                    </div>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">× {item.quantity}</p>
                      <p className="text-sm text-gray-500">GST: {item.gst}%</p>
                      {formatUserInputDetails(item) && (
                        <p className="text-xs text-gray-600 mt-1 bg-gray-50 p-1.5 rounded border">
                          {formatUserInputDetails(item)}
                        </p>
                      )}
                    </div>
                  </div>
                  <span>₹ {(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
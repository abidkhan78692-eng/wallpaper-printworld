"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { RiDeleteBinLine } from "react-icons/ri";
import { useRouter } from "next/navigation";
import Loading from "@/components/Loading";

interface CartItem {
  cart_id: number;
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  moq: number;
  gst: number;
  discount: number;
  image_url: string | null;
  user_input: string | null;
  input_details: string | null;
}

const CartPage: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>("");
 
  const router = useRouter();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await fetch("/api/cart");
        const data = await res.json();
        if (data.success) setCartItems(data.items);
      } catch (error) {
        console.error("Failed to fetch cart:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, []);

  const subtotal = cartItems.reduce(
    (acc, item) => acc + Number(item.price) * Number(item.quantity),
    0
  );

  const originalSubtotal = cartItems.reduce((acc, item) => {
    const itemDiscount = item.discount || 0;
    const originalUnitPrice = itemDiscount > 0 ? Number(item.price) / (1 - itemDiscount) : Number(item.price);
    return acc + originalUnitPrice * Number(item.quantity);
  }, 0);

  const discountAmount = originalSubtotal - subtotal;

  const gstAmount = cartItems.reduce(
    (acc, item) =>
      acc + (Number(item.price) * Number(item.quantity) * item.gst) / 100,
    0
  );

  const total = subtotal - couponDiscount + gstAmount;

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

  const handleQuantityChange = async (
    cart_id: number,
    newQuantity: number,
    moq: number
  ) => {
    if (newQuantity < moq) {
      alert(`Minimum order quantity for this product is ${moq}`);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) =>
        item.cart_id === cart_id ? { ...item, quantity: newQuantity } : item
      )
    );

    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart_id, quantity: newQuantity }),
      });

      const data = await res.json();
      if (!data.success) {
        alert(data.message || "Failed to update quantity");
      }
    } catch (error) {
      console.error("Error updating cart quantity:", error);
    }
  };

  const handleDelete = async (cart_id: number) => {
    try {
      const res = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart_id }),
      });
      const data = await res.json();
      if (data.success) {
        setCartItems((prev) => prev.filter((item) => item.cart_id !== cart_id));
      } else {
        alert(data.message || "Failed to remove item");
      }
    } catch (error) {
      console.error("Error deleting cart item:", error);
      alert("Something went wrong!");
    }
  };



  const handleCheckout = async () => {
    setIsCheckingOut(true);

    try {
      const updatePromises = cartItems.map((item) =>
        fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cart_id: item.cart_id,
            quantity: item.quantity,
          }),
        })
      );

      const results = await Promise.all(updatePromises);
      const allSuccessful = results.every((res) => res.ok);

      if (allSuccessful) {
        router.push("/checkout");
      } else {
        alert("Failed to update cart quantities. Please try again.");
        setIsCheckingOut(false);
      }
    } catch (error) {
      console.error("Error updating cart:", error);
      alert("Something went wrong while updating cart!");
      setIsCheckingOut(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (couponApplied) {
      setCouponMessage("Coupon already applied.");
      return;
    }

    if (!couponCode.trim()) {
      setCouponMessage("Enter a coupon code.");
      return;
    }

    try {
      const res = await fetch("/api/cart/apply-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          cart_total: subtotal,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setCouponApplied(true);
        setCouponDiscount(data.discount_amount);
        setAppliedCouponCode(data.coupon.code);
        setCouponMessage(data.message);
      } else {
        setCouponMessage(data.message || "Invalid coupon code.");
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      setCouponMessage("Failed to apply coupon. Please try again.");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-white text-black p-4 lg:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col gap-2 mb-8">
          <p className="text-sm uppercase tracking-widest text-gray-500 font-semibold">Shopping Bag</p>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">Your Cart</h1>
        </div>

        {cartItems.length === 0 ? (
          <p className="text-gray-600">Your cart is empty.</p>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-5">
              {cartItems.map((item: CartItem) => (
                <div
                  key={item.cart_id}
                  className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    <div className="relative w-full sm:w-32 h-48 sm:h-32 rounded-2xl overflow-hidden bg-gray-100">
                      <Image
                        src={item.image_url || "/placeholder.png"}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                      {item.discount > 0 && (
                        <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                          {Math.round(item.discount * 100)}% OFF
                        </span>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col gap-4">
                      <div className="flex justify-between gap-4">
                        <div>
                          <h2 className="font-semibold text-lg text-gray-900">{item.name}</h2>
                          <p className="text-sm text-gray-500">GST: {item.gst}%</p>
                          {item.moq > 1 && <p className="text-sm text-gray-500">MOQ: {item.moq}</p>}
                        </div>
                        <button
                          className="text-gray-400 hover:text-red-500 transition"
                          onClick={() => handleDelete(item.cart_id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <RiDeleteBinLine size={20} />
                        </button>
                      </div>

                      {formatUserInputDetails(item) && (
                        <div className="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-3 text-sm text-gray-700">
                          {formatUserInputDetails(item)}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-baseline gap-3">
                        {item.discount > 0 && (
                          <p className="text-sm text-gray-400 line-through">
                            ₹{" "}
                            {(Number(item.price) / (1 - item.discount)).toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })}
                          </p>
                        )}
                        <p className="text-2xl font-semibold text-gray-900">
                          ₹ {Number(item.price).toLocaleString()}
                        </p>
                      </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-2 py-1">
                          <button
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                            onClick={() =>
                              handleQuantityChange(item.cart_id, item.quantity - 1, item.moq)
                            }
                            disabled={item.quantity <= item.moq}
                          >
                            -
                          </button>
                          <span className="w-10 text-center font-semibold">{item.quantity}</span>
                          <button
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm hover:bg-gray-50"
                            onClick={() =>
                              handleQuantityChange(item.cart_id, item.quantity + 1, item.moq)
                            }
                          >
                            +
                          </button>
                        </div>

                        <div className="flex flex-col text-sm font-semibold text-gray-700">
                          {item.discount > 0 && (
                            <span className="text-gray-400 line-through">
                              ₹{" "}
                              {(
                                (Number(item.price) / (1 - item.discount)) *
                                item.quantity
                              ).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                            </span>
                          )}
                          <span className="text-lg text-gray-900">
                            ₹{" "}
                            {(Number(item.price) * item.quantity).toLocaleString(undefined, {
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          <span className="text-xs text-gray-500">
                            +{item.gst}% GST applied at checkout
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full lg:w-96 h-fit border border-gray-100 rounded-3xl p-6 lg:p-7 shadow-lg bg-white/80 backdrop-blur sticky top-8">
              <h2 className="text-2xl font-semibold mb-4 text-gray-900">Order Summary</h2>

              <div className="flex justify-between mb-2 text-sm text-gray-500">
                <span>Original total</span>
                <span className="line-through">
                  ₹ {originalSubtotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between mb-2 text-sm text-green-600 font-semibold">
                  <span>Discount</span>
                  <span>-₹ {discountAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="flex justify-between mb-2 font-semibold">
                <span>Subtotal</span>
                <span>₹ {subtotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between mb-4 text-gray-600">
                <span>GST</span>
                <span>₹ {gstAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              </div>

              <div className="h-px bg-gray-200 my-4" />

              

              <div className="h-px bg-gray-200 my-4" />

              <div className="mb-4 space-y-2">
                <label className="text-sm font-semibold text-gray-700" htmlFor="coupon">
                  Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="coupon"
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="Enter coupon"
                    disabled={couponApplied}
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50 transition"
                    disabled={couponApplied}
                  >
                    Apply
                  </button>
                </div>
                {couponMessage && (
                  <p className={`text-sm ${couponApplied ? "text-green-600" : "text-red-500"}`}>{couponMessage}</p>
                )}
              </div>

              {couponApplied && (
                <div className="flex justify-between mb-2 text-sm text-green-600 font-semibold">
                  <span>Coupon ({appliedCouponCode})</span>
                  <span>
                    -₹ {couponDiscount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}

              <div className="h-px bg-gray-200 my-4" />

              <div className="flex justify-between font-semibold text-lg mb-6">
                <span>Total payable</span>
                <span>₹ {total.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              </div>

              <button
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleCheckout}
                disabled={isCheckingOut}
              >
                {isCheckingOut ? "Processing..." : "Checkout"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
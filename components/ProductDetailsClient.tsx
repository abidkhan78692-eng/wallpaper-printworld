"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { useRouter } from "next/navigation";
import ProductReviews from "@/components/ProductReview";
import { createClient } from "@supabase/supabase-js";


import WidthHeightInput, {
  WidthHeightValue,
} from "@/components/inputs/WidthHeightInput";
import ChoiceInput, { ChoiceInputValue } from "@/components/inputs/ChoiceInput";
import DropdownInput, { DropdownInputValue } from "@/components/inputs/DropdownInput";
import NormalInput, { NormalInputValue } from "@/components/inputs/NormalInput";
import ImageDescInput, { ImageDescValue } from "@/components/inputs/ImageDescInput";
import SingleChoiceInput, {
  SingleChoiceOption,
  SingleChoiceValue,
} from "@/components/inputs/SingleChoiceInput";
import NestedChoiceInput, {
  MainChoiceOption,
  NestedChoiceValue,
} from "@/components/inputs/NestedChoiceInput";
import LiveViewers from "./Liveviewers";


interface ProductImageRow {
  image_id: number;
  product_id: number;
  image_url: string;
  preference: number;
}

interface ParsedAdditionalInput {
  image?: boolean;
  desc?: boolean;
  text?: boolean;  // Add this line
}

type ParsedInputDetails =
  | {
      input_type: "width_height";
      input_details: ["width", "height"];
      additional_input?: ParsedAdditionalInput;
    }
  | {
      input_type: "choice";
      input_details: string[];
      additional_input?: ParsedAdditionalInput;
    }
  | {
      input_type: "dropdown";
      input_details: string[];
      additional_input?: ParsedAdditionalInput;
    }
  | {
      input_type: "single_choice";
      input_details: SingleChoiceOption[];
      additional_input?: ParsedAdditionalInput;
    }
  | {
      input_type: "nested_choice";
      input_details: MainChoiceOption[];
      additional_input?: ParsedAdditionalInput;
    }
  | {
      input_type: "normal";
      input_details: "text";
      additional_input?: ParsedAdditionalInput;
    }
  | {
      input_type: "image_description";
      input_details: ["image", "description"];
      additional_input?: ParsedAdditionalInput;
    };


interface ProductRow {
  product_id: number;
  name: string;
  price: number;
  description: string;
  category?: string;
  moq?: number;
  discount?: number;
  input_details?: ParsedInputDetails | null;
}

interface Props {
  record: ProductRow;
  images: ProductImageRow[];
  userId?: number;
}

interface WishlistItem {
  wishlist_id: number;
  product_id: number;
  user_id?: number;
}

/** Extended type for userInput with additional image upload fields */
type ExtendedUserInputValue = {
  additionalPreview?: string;
  additionalImage?: string;
  additionalImageUploading?: boolean;
  additionalUploadedName?: string;
  additionalDesc?: string;
  additionalText?: string;  // Add this line
};

/** Base user input types */
type BaseUserInputValue =
  | WidthHeightValue
  | ChoiceInputValue
  | DropdownInputValue
  | NormalInputValue
  | ImageDescValue
  | SingleChoiceValue
  | NestedChoiceValue  
  | Record<string, unknown>; // fallback for any other shapes

/** union type for userInput state - includes base types plus additional upload fields */
type UserInputValue = BaseUserInputValue & ExtendedUserInputValue;

function getOptimizedImageUrl(url: string, width: number = 1200): string {
  if (!url || !url.startsWith("http")) return "";
  if (url.includes("supabase.co/storage/v1/object/public/")) {
    return (
      url.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/") +
      `?width=${width}&quality=85`
    );
  }
  return url;
}

const ProductDetailsClient: React.FC<Props> = ({ record, images }) => {
  const router = useRouter();
  const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
 const [deliveryDate, setDeliveryDate] = useState<string | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);

  const validImages = images.filter((img) => img.image_url && img.image_url.startsWith("http"));
  const isSingleChoiceProduct = record.input_details?.input_type === "single_choice";
  const [checkingDelivery, setCheckingDelivery] = useState(false);
  const [mainImage, setMainImage] = useState(
    validImages[0]?.image_url ? getOptimizedImageUrl(validImages[0].image_url, 1200) : ""
  );
  const [wishlistId, setWishlistId] = useState<number | null>(null);
  const [hover, setHover] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [moq, setMoq] = useState<number>(1);
  const [calculatedPrice, setCalculatedPrice] = useState<number>(
    isSingleChoiceProduct ? 0 : record.price
  );

  const [pincode, setPincode] = useState("");
  // typed user input
  const [userInput, setUserInput] = useState<UserInputValue>({});

  // --- INIT MOQ ---
  useEffect(() => {
    if (record.moq && record.moq > 1) {
      setMoq(record.moq);
      setQuantity(record.moq);
    }
  }, [record.moq]);

  // --- FETCH WISHLIST ---
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const res = await fetch("/api/wishlist");
        const data = await res.json();
        if (data.success) {
          const wishItem = (data.items as WishlistItem[]).find((w) => w.product_id === record.product_id);
          setWishlistId(wishItem?.wishlist_id ?? null);
        }
      } catch (err) {
        console.error("Error fetching wishlist:", err);
      }
    };
    fetchWishlist();
  }, [record.product_id]);

  // --- PRICE CALCULATION ---
  const minQuantity = Math.max(moq || 1, 1);

  useEffect(() => {
    const inputType = record.input_details?.input_type ?? null;

    // default base price (NO quantity multiply)
    let total = record.price;

    // width x height
    if (inputType === "width_height") {
      const maybeWH = userInput as WidthHeightValue;
      const w = Number(maybeWH.width);
      const h = Number(maybeWH.height);
      if (w > 0 && h > 0) {
        total = record.price * w * h;
      }
    }

    // choice: price * number of selections
    if (inputType === "choice") {
      const maybeChoice = userInput as ChoiceInputValue;
      const count = maybeChoice.selected?.length ?? 0;
      if (count > 0) {
        total = record.price * count;
      }
    }

    // dropdown: fixed price
    if (inputType === "dropdown") {
      const maybeDrop = userInput as DropdownInputValue;
      if (maybeDrop.selected?.length) {
        total = record.price;
      }
    }

    // single choice → exact SELECTED price
    if (inputType === "single_choice") {
      const maybeSingle = userInput as SingleChoiceValue;
      total = maybeSingle.selected?.price ?? 0;
    }

    // nested choice → exact SUB price
    if (inputType === "nested_choice") {
      const nested = userInput as NestedChoiceValue;
      if (nested?.selectedMain && nested?.selectedSub) {
        total = nested.selectedSub.price;
      }
    }

    setCalculatedPrice(total * quantity);
  }, [record.price, userInput, record.input_details, quantity]);

  const unitPrice = quantity > 0 ? calculatedPrice / quantity : 0;
  const discount = record.discount || 0;
  const discountedTotal = discount > 0 ? calculatedPrice * (1 - discount) : calculatedPrice;
  const discountedUnitPrice = quantity > 0 ? discountedTotal / quantity : 0;

  useEffect(() => {
    setQuantity((prev) => Math.max(prev, minQuantity));
  }, [minQuantity]);

  const handleQuantityDecrease = () => {
    setQuantity((prev) => Math.max(prev - 1, minQuantity));
  };

  const handleQuantityIncrease = () => {
    setQuantity((prev) => prev + 1);
  };

  const handleWishlistToggle = async () => {
    try {
      if (wishlistId) {
        const res = await fetch("/api/wishlist", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wishlist_id: wishlistId }),
        });
        const data = await res.json();
        if (data.success) setWishlistId(null);
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: record.product_id }),
        });
        const data = await res.json();
        if (data.success) setWishlistId(1);
      }
    } catch (err) {
      console.error("Error toggling wishlist:", err);
    }
  };

  // VALIDATION
  const validateUserInput = (): { valid: boolean; message?: string } => {
    const inputType = record.input_details?.input_type ?? null;

    // No validation needed if no input_details
    if (!record.input_details || !inputType) return { valid: true };

    switch (inputType) {
      case "width_height": {
        const maybeWH = userInput as WidthHeightValue;
        const w = typeof maybeWH.width === "number" ? maybeWH.width : Number(maybeWH.width);
        const h = typeof maybeWH.height === "number" ? maybeWH.height : Number(maybeWH.height);
        if (!w || !h) return { valid: false, message: "Please enter width and height" };
        if (w <= 0 || h <= 0) return { valid: false, message: "Width and height must be greater than 0" };
        break;
      }

      case "choice": {
        const maybeChoice = userInput as ChoiceInputValue;
        if (!maybeChoice.selected || maybeChoice.selected.length === 0) {
          return { valid: false, message: "Please select a choice" };
        }
        break;
      }

      case "dropdown": {
        const maybeDrop = userInput as DropdownInputValue;
        if (!maybeDrop.selected || maybeDrop.selected.length === 0) {
          return { valid: false, message: "Please select an option" };
        }
        break;
      }

      case "single_choice": {
        const maybeSingle = userInput as SingleChoiceValue;
        if (
          !maybeSingle.selected?.label ||
          typeof maybeSingle.selected.price !== "number" ||
          Number.isNaN(maybeSingle.selected.price)
        ) {
          return { valid: false, message: "Please select a size option" };
        }
        break;
      }

      case "normal": {
        const maybeNormal = userInput as NormalInputValue;
        if (!maybeNormal.text || (typeof maybeNormal.text === "string" && maybeNormal.text.trim() === "")) {
          return { valid: false, message: "Please enter the required information" };
        }
        break;
      }

      case "image_description": {
        const maybeImg = userInput as ImageDescValue;
        if (!maybeImg.image && (!maybeImg.description || (typeof maybeImg.description === "string" && maybeImg.description.trim() === ""))) {
          return { valid: false, message: "Please upload an image or provide a description" };
        }
        break;
      }

      default:
        break;
    }

    return { valid: true };
  };

  const handleAddToCart = async () => {
    const validation = validateUserInput();
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    try {
     const formattedUserInput = userInput;


      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: record.product_id,
          quantity,
          price: discountedUnitPrice,
          userInput: formattedUserInput,
        }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/cart");
      } else {
        alert(data.message || "Failed to add to cart");
      }
    } catch (err) {
      console.error("Error adding to cart:", err);
      alert("Something went wrong!");
    }
  };

  // Render dynamic input based on product config
const renderDynamicInput = () => {
  if (!record.input_details) return null;

  const { input_type, input_details, additional_input } = record.input_details;

  // Render main input (existing types)
  const mainInput = (() => {
    switch (input_type) {
      case "width_height":
        return (
          <WidthHeightInput onChange={(val) => setUserInput(val)} />
        );

      case "choice":
        return (
          <ChoiceInput
            options={Array.isArray(input_details) ? input_details : []}
            onChange={(val) => setUserInput(val)}
          />
        );

      case "dropdown":
        return (
          <DropdownInput
            options={Array.isArray(input_details) ? input_details : []}
            onChange={(val) => setUserInput(val)}
          />
        );

      case "single_choice":
        return (
          <SingleChoiceInput
            options={Array.isArray(input_details) ? input_details : []}
            onChange={(val) => setUserInput(val)}
          />
        );

      case "normal":
        return <NormalInput onChange={(val) => setUserInput(val)} />;

      case "image_description":
        return <ImageDescInput onChange={(val) => setUserInput(val)} />;

      case "nested_choice":
        return (
          <NestedChoiceInput
            options={Array.isArray(input_details) ? input_details : []}
            onChange={(val) => setUserInput(val)}
          />
        );

      default:
        return null;
    }
  })();

  // Render Additional Inputs
  return (
    <div className="space-y-4">
      {/* MAIN INPUT */}
      {mainInput}

      {/* Additional Image Input */}
      {/* Additional Image Input */}
{additional_input?.image && (
  <div className="mt-4">
    <label className="text-sm font-semibold text-gray-700">
      Upload Your Image (High Quality JPEG, PDF, CDR)
    </label>

    <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 hover:border-indigo-400 transition group mt-2">

  <div className="flex flex-col items-center gap-2">
    {/* Icon */}
    <div className="p-3 bg-white rounded-full shadow group-hover:shadow-md transition">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        className="w-7 h-7 text-gray-600 group-hover:text-indigo-500 transition"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0l-4 4m4-4v12"
        />
      </svg>
    </div>

    {/* Upload text */}
    <span className="text-gray-600 font-medium group-hover:text-indigo-600 transition">
      Click to Upload File
    </span>
  </div>

  {/* HIDDEN INPUT */}
  <input
    type="file"
    accept="image/*,.pdf,.cdr"
    className="hidden"
    onChange={async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      // *** SHOW PREVIEW IMMEDIATELY ***
      const previewUrl = URL.createObjectURL(file);

      setUserInput((prev) => ({
        ...prev,
        additionalPreview: previewUrl, // temporary preview
        additionalImageUploading: true, // show uploading state
      }));

      // *** Upload to Supabase ***
      const ext = file.name.split(".").pop();
      const fileName = `additional-${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from("user-input")
        .upload(fileName, file);

      if (error) {
        alert("Upload failed!");
        return;
      }

      const { data } = supabase.storage
        .from("user-input")
        .getPublicUrl(fileName);

      const finalUrl = data.publicUrl;

      // *** Save final URL ***
      setUserInput((prev) => ({
        ...prev,
        additionalImage: finalUrl,
        additionalImageUploading: false,
        additionalUploadedName: file.name,
      }));
    }}
  />
</label>

{/* SHOW PREVIEW & STATUS */}
{userInput.additionalPreview && (
  <div className="mt-3 flex items-center gap-3">
    {/* Preview Image */}
    <div className="relative w-20 h-20 bg-gray-200 rounded-lg overflow-hidden border">
      <Image
        src={userInput.additionalPreview}
        alt="Preview"
        fill
        className="object-cover"
      />
    </div>

    <div>
      {/* File name */}
      {userInput.additionalUploadedName && (
        <p className="text-sm text-gray-700 font-medium">
          {userInput.additionalUploadedName}
        </p>
      )}

      {/* Uploading... */}
      {userInput.additionalImageUploading && (
        <p className="text-blue-600 text-sm animate-pulse">
          Uploading...
        </p>
      )}

      {/* Uploaded */}
      {userInput.additionalImage &&
        !userInput.additionalImageUploading && (
          <p className="text-green-600 text-sm font-semibold">
            ✔ Uploaded Successfully
          </p>
        )}
    </div>
  </div>
)}


  </div>
)}


      {/* Additional Description Input */}
     {additional_input?.desc && (
  <div>
    <label className="text-sm font-semibold text-gray-700">
      Description
    </label>
    <textarea
      className="w-full border p-2 rounded"
      placeholder="Enter details..."
      onChange={(e) =>
        setUserInput((prev) => ({
          ...prev,
          additionalDesc: e.target.value,
        }))
      }
    />
  </div>
)}

      {/* Additional Text Input - ADD THIS */}
      {additional_input?.text && (
        <div>
          <label className="text-sm font-semibold text-gray-700">
            Additional Text
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Enter additional text..."
            onChange={(e) =>
              setUserInput((prev) => ({
                ...prev,
                additionalText: e.target.value,
              }))
            }
          />
        </div>
      )}



    </div>
  );
};

 const handleCheckDelivery = async () => {
    if (!pincode.trim() || pincode.length !== 6) {
      setDeliveryError("Please enter a valid 6-digit pincode");
      setDeliveryDate(null);
      return;
    }

    setCheckingDelivery(true);
    setDeliveryError(null);
    setDeliveryDate(null);

    try {
      const res = await fetch(`/api/check-delivery?pincode=${pincode}`);
      const data = await res.json();

      if (data.amazon_etd) {
        setDeliveryDate(data.amazon_etd);
        setDeliveryError(null);
      } else {
        setDeliveryError("Unable to check delivery for this pincode");
        setDeliveryDate(null);
      }
    } catch (error) {
      console.error("Error checking delivery:", error);
      setDeliveryError("Failed to check delivery. Please try again.");
      setDeliveryDate(null);
    } finally {
      setCheckingDelivery(false);
    }
  };


  const handleImageError = () => setImageError(true);

  const singleChoiceSelection =
    record.input_details?.input_type === "single_choice"
      ? (userInput as SingleChoiceValue)?.selected ?? null
      : null;

  return (
    <div className="min-h-screen w-full overflow-hidden bg-white p-4 text-black">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6">
        {/* Thumbnails */}
        {validImages.length > 1 && (
          <div className="flex flex-col gap-2 lg:gap-3 justify-start flex-shrink-0">
            {validImages.map((img) => (
              <div
                key={img.image_id}
                className={`relative w-16 h-16 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-lg overflow-hidden border cursor-pointer hover:scale-105 transition ${
                  mainImage === img.image_url ? "ring-2 ring-blue-600" : "opacity-80"
                }`}
                onClick={() => setMainImage(img.image_url)}
              >
                <Image src={img.image_url} alt={record.name} fill style={{ objectFit: "cover" }} sizes="96px" />
              </div>
            ))}
          </div>
        )}

        {/* Main Image */}
        <div className="flex-1 flex justify-center">
          <div className="relative w-full max-w-xl">
            <div
              className="relative w-full rounded-lg overflow-hidden border border-gray-200 bg-gray-100"
              style={{ paddingBottom: "100%" }}
            >
              {mainImage && !imageError ? (
                <Image src={mainImage} alt={record.name} fill className="object-contain" priority onError={handleImageError} />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-500">No Image Available</div>
              )}
              <button
                className="absolute bottom-2 right-2 bg-white p-2 rounded-full shadow hover:scale-110 transition"
                onClick={handleWishlistToggle}
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
              >
                {wishlistId || hover ? <AiFillHeart size={20} className="text-red-500" /> : <AiOutlineHeart size={20} className="text-gray-700" />}
              </button>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="flex-1 flex flex-col gap-4">
          <h1 className="text-2xl lg:text-3xl font-bold">{record.name}</h1>
          <p className="text-gray-700">{record.description}</p>

          {isSingleChoiceProduct ? (
            <p className="text-lg text-gray-700"></p>
          ) : (
            <>
              {discount > 0 ? (
                <div className="flex items-baseline gap-3">
                  <p className="text-lg text-gray-500 ">Price:</p>
                  <p className="text-lg text-gray-500 line-through">
                     ₹{unitPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}{" "}
                  </p>
                  <p className="text-xl font-semibold text-black">
                    ₹{discountedUnitPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}{" "}
                    {record.input_details?.input_type === "width_height" ? "/ sq. unit" : "/ unit"}
                  </p>
                  <span className="text-sm font-semibold text-red-500  px-2 py-1 rounded">
                    -{Math.round(discount * 100)}% OFF
                  </span>
                </div>
              ) : (
                <p className="text-lg">
                  Price: ₹{" "}
                  <span className="font-semibold">
                    {unitPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </span>{" "}
                  {record.input_details?.input_type === "width_height" ? "/ sq. unit" : "/ unit"}
                </p>
              )}
               {/* Quantity */}
          

              {moq > 1 && (
                <p className="text-sm text-gray-600">Minimum order quantity: {minQuantity}</p>
              )}

              
            </>
          )}

          {/* Dynamic Inputs */}
          {record.input_details && <div className="mt-4 p-4 rounded-lg ----------------------------------------------------------------
          
          ">{renderDynamicInput()}</div>}

         <div className="mb-4 space-y-2">
                <label className="text-sm font-semibold text-gray-700" htmlFor="pincode">
                  Check Delivery Date
                </label>
                <div className="flex gap-2">
                  <input
                    id="pincode"
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="Enter pincode"
                    maxLength={6}
                  />
                  <button
                    type="button"
                    onClick={handleCheckDelivery}
                    className="px-4 py-2 rounded-lg bg-gray-800 text-white font-semibold hover:bg-gray-900 disabled:opacity-50 transition"
                    disabled={checkingDelivery}
                  >
                    {checkingDelivery ? "Checking..." : "Check"}
                  </button>
                </div>
                {deliveryDate && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-sm text-green-700 font-medium">
                      ✓ Estimated delivery: <span className="font-semibold">{deliveryDate}</span>
                    </p>
                  </div>
                )}
                {deliveryError && (
                  <p className="text-sm text-red-500">{deliveryError}</p>
                )}
              </div>


          {/* Total Price */}
          <div>
            <p className="text-lg text-gray-500 line-through">
              Total: ₹ {calculatedPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-black">
                ₹ {discountedTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
              {discount > 0 && (
                <span className="text-sm font-semibold text-green-600">{Math.round(discount * 100)}% OFF</span>
              )}
            </div>

            {record.input_details?.input_type === "width_height" && (() => {
              const maybeWH = userInput as WidthHeightValue;
              const w = typeof maybeWH.width === "number" ? maybeWH.width : Number(maybeWH.width);
              const h = typeof maybeWH.height === "number" ? maybeWH.height : Number(maybeWH.height);
              if (w > 0 && h > 0) {
                return (
                  <p className="text-sm text-gray-600 mt-1">
                    {w} × {h} × {quantity} units
                  </p>
                );
              }
              return null;
            })()}

            {isSingleChoiceProduct && singleChoiceSelection && (
              <p className="text-sm text-gray-600 mt-1">
                {singleChoiceSelection.label} × {quantity} unit{quantity > 1 ? "s" : ""}
              </p>
            )}
          </div>

          <button onClick={handleAddToCart} className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition shadow-md hover:shadow-lg">
            Add to Cart
          </button>
          <LiveViewers/>
        </div>
        
      </div>

      <div className="mt-8">
        <ProductReviews productId={record.product_id} />
      </div>
    </div>
  );
};

export default ProductDetailsClient;

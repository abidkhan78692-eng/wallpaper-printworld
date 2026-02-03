"use client";

import React, { useState, useEffect } from "react";
import { FiUpload, FiPlus, FiX } from "react-icons/fi";
import Image from "next/image";
import type { InputDetails } from "@/types/product"; // ADD THIS AT TOP

import type {
  Product,
  ProductImage,
  Category,
  SingleChoiceOption,
} from "@/types/product"; // Adjust path as needed

type NestedChoiceType = {
  label: string;
  subOptions: { label: string; price: number }[];
};

interface ProductFormProps {
  mode: "add" | "edit";
  product?: Product | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function ProductForm({
  mode,
  product,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    gst: "18%",
    moq: "",
    discount: "",
    customCategory: "",
    input_type: "",
  });

  const [inputOptions, setInputOptions] = useState<string[]>([]);
  const [newOption, setNewOption] = useState<string>("");
  const [singleChoiceOptions, setSingleChoiceOptions] = useState<
    SingleChoiceOption[]
  >([]);
  const [newOptionName, setNewOptionName] = useState<string>("");
  const [newOptionPrice, setNewOptionPrice] = useState<string>("");

  
  const [loadingCategories, setLoadingCategories] = useState<boolean>(true);

  const [images, setImages] = useState<ProductImage[]>([]);
  const [uploading, setUploading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
const [subcategories, setSubcategories] = useState<Category[]>([]);
 const [nestedMainOptions, setNestedMainOptions] = useState<NestedChoiceType[]>([]);


  const [newMainLabel, setNewMainLabel] = useState<string>("");

  const [newSubLabel, setNewSubLabel] = useState<string>("");
  const [newSubPrice, setNewSubPrice] = useState<string>("");
// Additional Inputs (Image / Description toggles)
const [additionalInput, setAdditionalInput] = useState({
  image: false,
  desc: false,
  text: false,  // Add this line
});

// Fetch subcategories on mount
useEffect(() => {
  async function fetchSubcategories() {
    try {
      const res = await fetch("/api/subcategories");
      const data = await res.json();
      if (data.success && data.subcategories) {
        setSubcategories(data.subcategories);
      }
    } catch (err) {
      console.error("Failed to fetch subcategories:", err);
    } finally {
      setLoadingCategories(false);
    }
  }
  fetchSubcategories();
}, []);
  // Populate form when editing
  useEffect(() => {
    if (mode === "edit" && product) {
     const isCustomCategory =
  product.category &&
  !subcategories.some(
    (cat) => cat.name.toLowerCase() === product.category.toLowerCase()
  );

      setForm({
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        category: isCustomCategory ? "custom" : product.category || "",
        gst: product.gst,
        moq: product.moq ? product.moq.toString() : "",
        discount: product.discount ? (product.discount * 100).toString() : "",
        customCategory: isCustomCategory ? product.category : "",
        input_type: product.input_details?.input_type || "",
      });

      setImages(
        [...product.images].sort((a, b) => a.preference - b.preference)
      );

      // Parse existing input_details
      if (product.input_details) {
        const { input_type, input_details } = product.input_details;

        if (input_type === "single_choice") {
          // Type guard to check if it's SingleChoiceOption[]
          const details = input_details;
          if (
            Array.isArray(details) &&
            details.length > 0 &&
            typeof details[0] === "object" &&
            "label" in details[0] &&
            "price" in details[0]
          ) {
            setSingleChoiceOptions(details as SingleChoiceOption[]);
          }
        } 
        else if (input_type === "choice" || input_type === "dropdown") {
          // Type guard for string[]
          if (
            Array.isArray(input_details) &&
            (input_details.length === 0 || typeof input_details[0] === "string")
          ) {
            setInputOptions(input_details as string[]);
          }
        }
else if (input_type === "nested_choice") {
  if (
    Array.isArray(input_details) &&
    input_details.every((item: unknown) => {
      // item must be an object
      if (typeof item !== "object" || item === null) return false;

      // must contain label and subOptions
      if (
        !("label" in item) ||
        !("subOptions" in item)
      ) {
        return false;
      }

      const subOptions = (item as { subOptions: unknown }).subOptions;

      // subOptions must be an array
      if (!Array.isArray(subOptions)) return false;

      // validate each sub option
      return subOptions.every((sub: unknown) => {
        if (typeof sub !== "object" || sub === null) return false;

        return "label" in sub && "price" in sub;
      });
    })
  ) {
    setNestedMainOptions(input_details as NestedChoiceType[]);
  }
}



// Load additional_input
// Load additional_input
if (product.input_details?.additional_input) {
  setAdditionalInput({
    image: !!product.input_details.additional_input.image,
    desc: !!product.input_details.additional_input.desc,
    text: !!product.input_details.additional_input.text,  // Add this line
  });
}

      }
    }
}, [mode, product, subcategories]); // Changed from 'categories' to 'subcategories'
 



  async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || e.target.files.length === 0) return;

    setUploading(true);
    setMessage("Uploading images...");

    const formData = new FormData();
    Array.from(e.target.files).forEach((file) =>
      formData.append("files", file)
    );

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (res.ok && Array.isArray(data.urls)) {
        const newImages = data.urls.map((url: string, index: number) => ({
          url,
          preference: images.length + index + 1,
        }));
        setImages((prev) => [...prev, ...newImages]);
        setMessage(`✅ ${newImages.length} image(s) uploaded`);
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage("❌ Upload failed: " + (data?.error ?? "unknown error"));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Upload failed: Network error");
    } finally {
      setUploading(false);
    }
  }

  const handleAddOption = () => {
    if (!newOption.trim()) return;
    setInputOptions((prev) => [...prev, newOption.trim()]);
    setNewOption("");
  };

  const handleRemoveOption = (index: number) => {
    setInputOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const addSingleChoiceOption = () => {
    const label = newOptionName.trim();
    if (!label) return;
    const price = newOptionPrice === "" ? 0 : Number(newOptionPrice);
    if (Number.isNaN(price)) return;

    setSingleChoiceOptions((prev) => [...prev, { label, price }]);
    setNewOptionName("");
    setNewOptionPrice("");
  };

  const removeSingleChoiceOption = (index: number) => {
    setSingleChoiceOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const removeImage = (preference: number) => {
    const filtered = images.filter((img) => img.preference !== preference);
    const reordered = filtered.map((img, idx) => ({
      ...img,
      preference: idx + 1,
    }));
    setImages(reordered);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (images.length === 0) {
      setMessage("❌ Please upload at least one image.");
      return;
    }

    const finalCategory =
      form.category === "custom" ? form.customCategory : form.category;
let input_details: InputDetails | null = null;



    switch (form.input_type) {
      case "width_height":
        input_details = {
          input_type: "width_height",
          input_details: ["width", "height"],
          additional_input: additionalInput,
        };
        break;

      case "choice":
      case "dropdown":
        input_details = {
          input_type: form.input_type,
          input_details: inputOptions,
          additional_input: additionalInput,
        };
        break;

      case "single_choice":
        input_details = {
          input_type: "single_choice",
          input_details: singleChoiceOptions,
          additional_input: additionalInput,
        };
        break;

      case "normal":
        input_details = {
          input_type: "normal",
          input_details: ["text"],
          additional_input: additionalInput,
        };
        break;

      case "image_description":
        input_details = {
          input_type: "image_description",
          input_details: ["image", "description"],
          additional_input: additionalInput,
        };
        break;

      case "simple":
        input_details = null;
      
        break;

      case "nested_choice":
  input_details = {
    input_type: "nested_choice",
    input_details: nestedMainOptions,
    additional_input: additionalInput,
  };
  break;


      default:
        input_details = null;
    }

const payload = {
  ...(mode === "edit" && product ? { product_id: product.product_id } : {}),
  name: form.name,
  description: form.description,
  price: parseFloat(form.price),
  category: finalCategory,
  gst: form.gst,
  moq: form.moq ? parseInt(form.moq) : null,
  discount: form.discount ? parseFloat(form.discount) / 100 : 0,
  input_details,   // additional_input is inside it
  images,
};


    try {
      const res = await fetch("/api/admin/products", {
        method: mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(
          mode === "edit"
            ? "✅ Product updated successfully!"
            : "✅ Product added successfully!"
        );

        if (mode === "add") {
          // Reset form for add mode
          setForm({
            name: "",
            description: "",
            price: "",
            category: "",
            gst: "18%",
            moq: "",
            discount: "",
            customCategory: "",
            input_type: "",
          });
          setImages([]);
          setInputOptions([]);
          setSingleChoiceOptions([]);
          setNestedMainOptions([]);

        }

        if (onSuccess) {
          setTimeout(() => onSuccess(), 1000);
        }
      } else {
        setMessage("❌ " + (data?.error ?? `Failed to ${mode} product`));
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Network or server error");
    }
  }

  return (
    <div className="bg-white/90 backdrop-blur-lg shadow-xl rounded-2xl p-6 md:p-10">
      <h2 className="text-3xl font-bold mb-6 text-gray-800 border-b pb-4">
        {mode === "edit" ? `Edit Product: ${product?.name}` : "Add New Product"}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <input
          type="text"
          placeholder="Product Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />

        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-24"
        />

        <input
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />

        <input
          type="number"
          placeholder="Minimum Order Quantity (MOQ)"
          value={form.moq}
          onChange={(e) => setForm({ ...form, moq: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Discount Percentage (0-99%)
          </label>
          <input
            type="number"
            placeholder="Discount % (e.g., 20 for 20% off)"
            value={form.discount}
            onChange={(e) => setForm({ ...form, discount: e.target.value })}
            min="0"
            max="99"
            step="1"
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Leave empty for no discount, or enter a percentage (e.g., 20 for 20% off)
          </p>
        </div>

        <div>
    <select
  value={form.category}
  onChange={(e) => setForm({ ...form, category: e.target.value })}
  className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
  required
  disabled={loadingCategories}
>
  <option value="">
    {loadingCategories ? "Loading subcategories..." : "Select subcategory"}
  </option>
  {subcategories.map((cat) => (
    <option key={cat.slug} value={cat.name}>
      {cat.name}
    </option>
  ))}
  <option value="custom">➕ Create Custom Subcategory</option>
</select>
{form.category === "custom" && (
  <input
    type="text"
    placeholder="Enter custom subcategory"
    value={form.customCategory}
    onChange={(e) =>
      setForm({ ...form, customCategory: e.target.value })
    }
    className="w-full border border-gray-300 p-3 rounded-lg mt-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    required
  />
)}
        </div>

        <select
          value={form.gst}
          onChange={(e) => setForm({ ...form, gst: e.target.value })}
          className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        >
          <option value="">Select GST</option>
          <option value="0%">0%</option>
          <option value="5%">5%</option>
          <option value="18%">18%</option>
        </select>

        <div>
          <label className="block font-medium text-gray-700 mb-2">
            Select Input Type
          </label>
          <select
            value={form.input_type}
            onChange={(e) => setForm({ ...form, input_type: e.target.value })}
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          >
            <option value="">Choose Input Type</option>
            <option value="width_height">Width × Height</option>
            <option value="choice">Multiple Design</option>
            <option value="single_choice">
              Color Option
            </option>
            <option value="nested_choice">
              Offset Job
            </option>
            <option value="normal">Text</option>
            <option value="image_description">Image + Description</option>
            <option value="dropdown">Dropdown</option>
            <option value="simple">None</option>
          </select>
        </div>

        {(form.input_type === "choice" || form.input_type === "dropdown") && (
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold mb-3">
              {form.input_type === "choice"
                ? "Add Choice Options"
                : "Add Dropdown Options"}
            </h3>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Enter option"
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), handleAddOption())
                }
                className="flex-1 border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddOption}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                <FiPlus />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {inputOptions.map((opt, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 bg-indigo-100 px-3 py-1 rounded-full"
                >
                  <span>{opt}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(i)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FiX size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {form.input_type === "single_choice" && (
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold mb-3">
              Add Single Choice Options (with price)
            </h3>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Option name (e.g., Medium)"
                value={newOptionName}
                onChange={(e) => setNewOptionName(e.target.value)}
                className="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <input
                type="number"
                placeholder="Extra Price"
                value={newOptionPrice}
                onChange={(e) => setNewOptionPrice(e.target.value)}
                className="border p-2 rounded w-32 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <button
                type="button"
                onClick={addSingleChoiceOption}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
              >
                <FiPlus />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {singleChoiceOptions.map((opt, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center p-2 bg-white rounded border"
                >
                  <span>
                    {opt.label} — ₹{opt.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSingleChoiceOption(i)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FiX size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {form.input_type === "nested_choice" && (
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold mb-3">
              Nested Choice – Main Options + Sub Options
            </h3>

            {/* Add Main Option */}
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Main choice (e.g., Front Only)"
                value={newMainLabel}
                onChange={(e) => setNewMainLabel(e.target.value)}
                className="flex-1 border p-2 rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newMainLabel.trim()) return;
                  setNestedMainOptions((prev) => [
                    ...prev,
                    { label: newMainLabel, subOptions: [] },
                  ]);
                  setNewMainLabel("");
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
              >
                <FiPlus />
              </button>
            </div>

            {/* List of Main Options */}
            {nestedMainOptions.map((main, index) => (
              <div
                key={index}
                className="border border-gray-300 p-3 rounded-lg mb-4 bg-white"
              >
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold">{main.label}</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setNestedMainOptions((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                    className="text-red-500 hover:text-red-700"
                  >
                    <FiX size={18} />
                  </button>
                </div>

                {/* Add Sub Option */}
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    placeholder="Sub choice (e.g., 100pc)"
                    value={newSubLabel}
                    onChange={(e) => setNewSubLabel(e.target.value)}
                    className="flex-1 border p-2 rounded-lg"
                  />

                  <input
                    type="number"
                    placeholder="Price"
                    value={newSubPrice}
                    onChange={(e) => setNewSubPrice(e.target.value)}
                    className="w-32 border p-2 rounded-lg"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      if (!newSubLabel || newSubPrice === "") return;

                      const updated = [...nestedMainOptions];
                      updated[index].subOptions.push({
                        label: newSubLabel,
                        price: Number(newSubPrice),
                      });

                      setNestedMainOptions(updated);
                      setNewSubLabel("");
                      setNewSubPrice("");
                    }}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
                  >
                    <FiPlus />
                  </button>
                </div>

                {/* List Sub Options */}
                <div className="flex flex-col gap-2">
                  {main.subOptions.map((sub, subIndex) => (
                    <div
                      key={subIndex}
                      className="flex justify-between items-center bg-gray-100 p-2 rounded"
                    >
                      <span>
                        {sub.label} — ₹{sub.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...nestedMainOptions];
                          updated[index].subOptions = updated[
                            index
                          ].subOptions.filter((_, i) => i !== subIndex);
                          setNestedMainOptions(updated);
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

{/* Additional Input Toggles */}
{form.input_type && (
  <div className="border rounded-lg p-4 bg-gray-50 mt-4">
    <h3 className="font-semibold mb-3">Additional Input Fields</h3>

    <div className="flex gap-6">
      {/* Image Toggle */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={additionalInput.image}
          onChange={() =>
            setAdditionalInput((prev) => ({
              ...prev,
              image: !prev.image,
            }))
          }
        />
        <span>Image</span>
      </label>

      {/* Description Toggle */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={additionalInput.desc}
          onChange={() =>
            setAdditionalInput((prev) => ({
              ...prev,
              desc: !prev.desc,
            }))
          }
        />
        <span>Description</span>
      </label>

      {/* Text Toggle - ADD THIS */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={additionalInput.text}
          onChange={() =>
            setAdditionalInput((prev) => ({
              ...prev,
              text: !prev.text,
            }))
          }
        />
        <span>Text</span>
      </label>
    </div>
  </div>
)}


        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-indigo-400 transition-colors duration-200 bg-gray-50 hover:bg-gray-100">
          <label className="cursor-pointer text-gray-600 text-sm flex flex-col items-center justify-center gap-2">
            <div className="flex flex-col items-center justify-center">
              <FiUpload
                size={28}
                className={`${
                  uploading ? "text-indigo-500 animate-bounce" : "text-gray-500"
                }`}
              />
              <span className="font-medium mt-2">
                {uploading ? "Uploading..." : "Click to Upload Images"}
              </span>
            </div>

            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFilesChange}
              className="hidden"
            />
          </label>

          {message && (
            <p
              className={`text-sm mt-3 ${
                message.includes("✅")
                  ? "text-green-600"
                  : message.includes("❌")
                  ? "text-red-500"
                  : "text-gray-500"
              }`}
            >
              {message}
            </p>
          )}
        </div>

        {images.length > 0 && (
          <div className="border rounded-lg p-3 bg-gray-50">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {images.map((img) => (
                <div key={img.preference} className="relative group">
                  <div className="relative w-full h-32">
                    <Image
                      src={img.url}
                      alt={`Image ${img.preference}`}
                      fill
                      className="object-cover rounded-lg border shadow"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(img.preference)}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <FiX size={16} />
                    </button>
                  </div>
                  <span className="text-xs text-gray-500 text-center block mt-1">
                    #{img.preference}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition font-semibold shadow-lg"
          >
            {mode === "edit" ? "Update Product" : "Add Product"}
          </button>

          {mode === "edit" && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-200 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-300 transition font-semibold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

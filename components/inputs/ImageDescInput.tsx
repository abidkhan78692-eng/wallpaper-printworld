"use client";
import React, { useState } from "react";
import { FiUpload } from "react-icons/fi";
import Image from "next/image";
import { createClient } from "@supabase/supabase-js";

// Proper type for emitted value
export interface ImageDescValue {
  image: string | null;
  description: string;
}

interface Props {
  onChange: (val: ImageDescValue) => void;
}

export default function ImageDescInput({ onChange }: Props) {
  const [desc, setDesc] = useState("");
  const [preview, setPreview] = useState<string>("");
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Upload function with proper typing
  const uploadToSupabase = async (file: File): Promise<string | null> => {
    try {
      const ext = file.name.split(".").pop();
      const fileName = `user-${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from("user-input")
        .upload(fileName, file);

      if (error) return null;

      const { data } = supabase.storage
        .from("user-input")
        .getPublicUrl(fileName);

      return data.publicUrl;
    } catch {
      return null;
    }
  };

  // Handle image selection
  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file)); // Only for UI preview
    setUploading(true);

    const url = await uploadToSupabase(file);
    setUploading(false);

    if (url) {
      setUploadedUrl(url);
      onChange({ image: url, description: desc });
    } else {
      alert("Image upload failed!");
    }
  };

  // Handle description
  const handleDesc = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setDesc(text);

    onChange({
      image: uploadedUrl, // Only the Supabase URL
      description: text,
    });
  };

  return (
    <div className="mt-3 space-y-3">
      {/* Upload button */}
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition">
        <FiUpload size={22} className="text-gray-500 mb-1" />

        <span className="text-gray-600 text-sm">
          {uploading
            ? "Uploading..."
            : uploadedUrl
            ? "Image uploaded"
            : "Click to upload image"}
        </span>

        <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
      </label>

      {/* Preview with next/image */}
      {preview && (
        <div className="relative w-28 h-28 border rounded-lg overflow-hidden">
          <Image
            src={preview}
            alt="Uploaded preview"
            fill
            className="object-cover"
          />
        </div>
      )}

      {/* Description */}
      <input
        type="text"
        placeholder="Enter description"
        value={desc}
        onChange={handleDesc}
        className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-black"
      />
    </div>
  );
}

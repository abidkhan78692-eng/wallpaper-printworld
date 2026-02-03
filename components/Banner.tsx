"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";

interface Banner {
  id: number;
  title: string;
  image_url: string;
  link?: string;
  display_order: number;
}

export default function Carousel() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const res = await fetch("/api/admin/banners?active=true");
      const data = await res.json();
      if (data.success) setBanners(data.banners);
    } catch (err) {
      console.error("Failed to fetch banners:", err);
    }
  };

  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  if (banners.length === 0) return null;

  return (
    <div className="w-full overflow-hidden relative mb-4 rounded-2xl">
      <div
        className="flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.map((banner) => (
          <div key={banner.id} className="flex-shrink-0 w-full relative">
            <Image
              src={banner.image_url}
              alt={banner.title}
              width={1920}
              height={600}
              className="w-full h-auto object-cover"
              priority
            />
            {banner.link && (
              <a
                href={banner.link}
                className="absolute inset-0"
                aria-label={`Go to ${banner.title}`}
              ></a>
            )}
          </div>
        ))}
      </div>

      {/* Navigation Dots */}
      <div className="absolute bottom-4 w-full flex justify-center gap-2">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              current === index ? "bg-white scale-110" : "bg-gray-400/70"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

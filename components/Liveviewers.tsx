"use client";

import { useEffect, useState } from "react";

export default function LiveViewers() {
  const generateRandom = () => Math.floor(Math.random() * (30 - 2 + 1)) + 2;

  const [viewers, setViewers] = useState(generateRandom());

  useEffect(() => {
    const interval = setInterval(() => {
      setViewers(generateRandom());
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <p className="text-sm w-full bg-gray-100 p-3 flex items-center justify-center text-gray-600 font-medium">
      {viewers} customers are viewing this product
    </p>
  );
}

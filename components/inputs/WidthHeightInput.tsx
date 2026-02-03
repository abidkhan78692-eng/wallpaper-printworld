"use client";
import React, { useState } from "react";

// Strong typing for returned object
export interface WidthHeightValue {
  width: number | "";
  height: number | "";
}

interface Props {
  onChange: (val: WidthHeightValue) => void;
}

export default function WidthHeightInput({ onChange }: Props) {
  const [values, setValues] = useState<WidthHeightValue>({
    width: "",
    height: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const updated: WidthHeightValue = {
      ...values,
      [name]: value === "" ? "" : Number(value),
    };

    setValues(updated);
    onChange(updated);
  };

  return (
    <div className="flex gap-4 mt-2">
      <input
        type="number"
        name="width"
        placeholder="Width"
        value={values.width}
        onChange={handleChange}
        className="border p-2 rounded-lg w-full focus:ring-2 focus:ring-black"
      />

      <input
        type="number"
        name="height"
        placeholder="Height"
        value={values.height}
        onChange={handleChange}
        className="border p-2 rounded-lg w-full focus:ring-2 focus:ring-black"
      />
    </div>
  );
}

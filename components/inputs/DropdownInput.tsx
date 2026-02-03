"use client";
import React, { useState } from "react";

// Define the exact structure of the returned value
export interface DropdownInputValue {
  selected: string[];
}

interface Props {
  options: string[];
  onChange: (val: DropdownInputValue) => void;
}

export default function DropdownInput({ options, onChange }: Props) {
  const [selected, setSelected] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelected(value);
    onChange({ selected: value ? [value] : [] });
  };

  return (
    <div className="mt-2">
      <select
        value={selected}
        onChange={handleChange}
        className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-black"
      >
        <option value="">Select an option</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

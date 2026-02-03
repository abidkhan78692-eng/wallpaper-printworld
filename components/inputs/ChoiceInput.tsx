"use client";
import React, { useState } from "react";
import { FiCheck } from "react-icons/fi";

// Define the exact shape of the output
export interface ChoiceInputValue {
  selected: string[];
}

interface Props {
  options: string[];
  onChange: (val: ChoiceInputValue) => void;
}

export default function ChoiceInput({ options, onChange }: Props) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleOption = (opt: string) => {
    const newSelected = selected.includes(opt)
      ? selected.filter((o) => o !== opt)
      : [...selected, opt];

    setSelected(newSelected);
    onChange({ selected: newSelected });
  };

  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => toggleOption(opt)}
          className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition ${
            selected.includes(opt)
              ? "bg-black text-white border-black"
              : "bg-white border-gray-300 hover:bg-gray-100"
          }`}
        >
          {selected.includes(opt) && <FiCheck size={16} />}
          {opt}
        </button>
      ))}
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";

export interface SingleChoiceOption {
  label: string;
  price: number;
}

export interface SingleChoiceValue {
  selected: SingleChoiceOption | null;
}

interface Props {
  options: SingleChoiceOption[];
  onChange: (value: SingleChoiceValue) => void;
}

export default function SingleChoiceInput({ options, onChange }: Props) {
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  // Auto-select the first option on mount
  useEffect(() => {
    if (options.length > 0 && selectedLabel === null) {
      const firstOption = options[0];
      setSelectedLabel(firstOption.label);
      onChange({ selected: firstOption });
    }
  }, [options, selectedLabel, onChange]);

  const handleSelect = (option: SingleChoiceOption) => {
    setSelectedLabel(option.label);
    onChange({ selected: option });
  };

  if (!options.length) {
    return <p className="text-sm text-gray-500">No options available</p>;
  }

  return (
    <div className="flex flex-wrap gap-3">
      {options.map((option) => {
        const isActive = selectedLabel === option.label;
        return (
          <button
            key={option.label}
            type="button"
            onClick={() => handleSelect(option)}
            className={`flex items-center gap-3 rounded-full border-2 px-6 py-3 transition-all duration-200 ${
              isActive
                ? "border-black bg-black text-white shadow-md scale-105"
                : "border-gray-300 bg-white text-gray-700 hover:border-black hover:bg-gray-100 hover:scale-105"
            }`}
          >
            <span className={`font-semibold text-base ${isActive ? "text-white" : "text-gray-800"}`}>
              {option.label}
            </span>
           
          </button>
        );
      })}
    </div>
  );
}


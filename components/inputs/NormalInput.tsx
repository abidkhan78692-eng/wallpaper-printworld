"use client";
import React from "react";

// Proper type for the emitted value
export interface NormalInputValue {
  text: string;
}

interface Props {
  onChange: (val: NormalInputValue) => void;
}

export default function NormalInput({ onChange }: Props) {
  return (
    <div className="mt-2">
      <input
        type="text"
        placeholder="Enter your text here"
        onChange={(e) => onChange({ text: e.target.value })}
        className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-black"
      />
    </div>
  );
}

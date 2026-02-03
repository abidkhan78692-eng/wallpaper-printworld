"use client";

import React, { useEffect, useState } from "react";

export interface NestedSubOption {
  label: string;
  price: number;
}

export interface MainChoiceOption {
  label: string;
  subOptions: NestedSubOption[];
}

export interface NestedChoiceValue {
  selectedMain: MainChoiceOption | null;
  selectedSub: NestedSubOption | null;
}

interface Props {
  options: MainChoiceOption[];
  onChange: (value: NestedChoiceValue) => void;
}

export default function NestedChoiceInput({ options, onChange }: Props) {
  const [selectedMain, setSelectedMain] = useState<MainChoiceOption | null>(null);
  const [selectedSub, setSelectedSub] = useState<NestedSubOption | null>(null);

  // ⭐ AUTO-SELECT FIRST MAIN + FIRST SUB OPTION ON MOUNT
  useEffect(() => {
    if (options.length > 0 && !selectedMain) {
      const firstMain = options[0]; // FRONT ONLY
      const firstSub = firstMain.subOptions[0] ?? null; // 100pc

      setSelectedMain(firstMain);
      setSelectedSub(firstSub);

      onChange({
        selectedMain: firstMain,
        selectedSub: firstSub,
      });
    }
  }, [options, selectedMain, onChange]);

  const handleMainSelect = (main: MainChoiceOption) => {
    const firstSub = main.subOptions[0] ?? null;

    setSelectedMain(main);
    setSelectedSub(firstSub);

    onChange({
      selectedMain: main,
      selectedSub: firstSub,
    });
  };

  const handleSubSelect = (sub: NestedSubOption) => {
    setSelectedSub(sub);

    onChange({
      selectedMain,
      selectedSub: sub,
    });
  };

  return (
    <div className="space-y-3">
      {/* Main Options */}
      <div className="flex flex-wrap gap-3">
        {options.map((main) => {
          const active = selectedMain?.label === main.label;
          return (
            <button
              key={main.label}
              onClick={() => handleMainSelect(main)}
              type="button"
              className={`px-4 py-2 rounded-lg border-2 ${
                active ? "bg-black text-white border-black" : "border-gray-300"
              }`}
            >
              {main.label}
            </button>
          );
        })}
      </div>

      {/* Sub Options */}
      {selectedMain && (
        <div className="flex flex-wrap gap-3 mt-10">
          {selectedMain.subOptions.map((sub) => {
            const active = selectedSub?.label === sub.label;
            return (
              <button
                key={sub.label}
                onClick={() => handleSubSelect(sub)}
                type="button"
                className={`px-4 py-2 rounded-lg border-2 ${
                  active
                    ? "bg-black text-white border-black"
                    : "border-black"
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

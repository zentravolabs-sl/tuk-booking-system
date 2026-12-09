"use client";

import React, { type ReactNode } from "react";
import { Minus, Plus, Users } from "lucide-react";

interface PassengerStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  singularLabel?: string;
  pluralLabel?: string;
  icon?: ReactNode;
}

export function PassengerStepper({
  value,
  onChange,
  min = 1,
  max = 2,
  singularLabel = "Passenger",
  pluralLabel = "Passengers",
  icon
}: PassengerStepperProps) {
  const decrement = () => {
    if (value > min) onChange(value - 1);
  };

  const increment = () => {
    if (value < max) onChange(value + 1);
  };

  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200">
      <div className="flex items-center gap-2.5 min-w-0">
        {icon || <Users className="w-4 h-4 text-gray-400 shrink-0" />}
        <span className="text-sm font-bold text-[#202820] truncate">
          {value} {value === 1 ? singularLabel : pluralLabel}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={decrement}
          disabled={value <= min}
          aria-label={`Decrease ${pluralLabel.toLowerCase()}`}
          className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-[#164B35] hover:bg-[#FFF8ED] hover:border-[#E8B44C] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-200 transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>

        <span className="w-6 text-center text-sm font-extrabold text-[#202820] tabular-nums">
          {value}
        </span>

        <button
          type="button"
          onClick={increment}
          disabled={value >= max}
          aria-label={`Increase ${pluralLabel.toLowerCase()}`}
          className="w-8 h-8 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-[#164B35] hover:bg-[#FFF8ED] hover:border-[#E8B44C] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-200 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}


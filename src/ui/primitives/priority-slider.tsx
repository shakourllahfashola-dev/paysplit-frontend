"use client";

import { cn } from "@/lib/cn";

interface PrioritySliderProps {
  id?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  label?: string;
}

export function PrioritySlider({
  id = "priority-slider",
  value,
  min = 1,
  max = 10,
  onChange,
  label = "Execution priority (1 runs first)",
}: PrioritySliderProps) {
  const clamped = Math.min(max, Math.max(min, value));
  const fillPercent = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-2 rounded-xl border border-gray-150 bg-surface-subtle p-3.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-gray-850">
          {label}
        </label>
        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
          Priority #{clamped}
        </span>
      </div>

      <div className="relative flex items-center">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={1}
          value={clamped}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={clamped}
          style={{
            background: `linear-gradient(to right, #33a7f5 0%, #33a7f5 ${fillPercent}%, #ebebeb ${fillPercent}%, #ebebeb 100%)`,
          }}
          className={cn(
            "h-3 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-gray-600 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm"
          )}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] text-gray-700">
        <span>1 (Highest)</span>
        <span>5 (Standard)</span>
        <span>10 (Lowest)</span>
      </div>
    </div>
  );
}

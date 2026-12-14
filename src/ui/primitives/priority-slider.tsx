"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface PrioritySliderProps {
  value: number;
  onChange: (priority: number) => void;
  id?: string;
  label?: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
}

const PRIORITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export function PrioritySlider({
  value,
  onChange,
  id = "split-priority",
  label = "Execution priority",
  min = 1,
  max = 10,
  disabled = false,
  className,
}: PrioritySliderProps) {
  const clamped = Math.min(max, Math.max(min, Math.round(value)));
  const fillPercent = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-xs font-medium text-gray-700">
        <span>Highest ({min})</span>
        <span className="rounded-md bg-brand-50 px-2 py-0.5 text-brand-700">
          Priority {clamped}
        </span>
        <span>Lowest ({max})</span>
      </div>

      <div className="relative flex items-center py-1">
        <div className="pointer-events-none absolute inset-x-0 h-2 rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${fillPercent}%` }}
          />
        </div>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={1}
          value={clamped}
          disabled={disabled}
          aria-label={label}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(Math.min(max, Math.max(min, Math.round(parsed))));
            }
          }}
          className="relative z-10 h-4 w-full cursor-pointer appearance-none bg-transparent accent-brand-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 disabled:cursor-not-allowed"
        />
      </div>

      <div className="flex justify-between px-0.5 text-[11px] text-gray-600" aria-hidden="true">
        {PRIORITIES.map((num) => (
          <span
            key={num}
            className={cn(
              "w-4 text-center tabular-nums",
              num === clamped ? "font-semibold text-brand-700" : ""
            )}
          >
            {num}
          </span>
        ))}
      </div>
    </div>
  );
}

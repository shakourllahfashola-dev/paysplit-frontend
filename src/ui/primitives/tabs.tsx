"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface TabOption {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  options: readonly TabOption[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function Tabs({ options, value, onChange, ariaLabel = "Section tabs", className }: TabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[#E5E7EB] bg-[#F2F4F7] p-1",
        className
      )}
    >
      {options.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[8px] px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-600 cursor-pointer",
              active ? "bg-white text-black shadow-2xs" : "text-gray-700 hover:text-black"
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                  active ? "bg-brand-50 text-brand-700" : "bg-gray-200/70 text-gray-700"
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

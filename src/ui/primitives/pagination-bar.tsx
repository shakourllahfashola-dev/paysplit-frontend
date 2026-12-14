"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export function PaginationBar({
  page,
  totalPages,
  shownCount,
  totalItems,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  shownCount: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
}) {
  const safeTotalPages = Math.max(1, totalPages);
  const current = Math.min(safeTotalPages - 1, Math.max(0, page));

  const pageNumbers: number[] = [];
  const maxVisible = Math.min(5, safeTotalPages);
  for (let i = 0; i < maxVisible; i += 1) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-4 text-xs text-gray-700 sm:flex-row">
      <p>
        Showing <span className="font-medium text-gray-850">{shownCount}</span> of{" "}
        <span className="font-medium text-gray-850">{totalItems.toLocaleString()}</span> activity entries
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={current <= 0}
          onClick={() => onPageChange(current - 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {pageNumbers.map((num) => {
          const active = num === current;
          return (
            <button
              key={num}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onPageChange(num)}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full text-xs transition-colors cursor-pointer",
                active
                  ? "bg-black font-semibold text-white"
                  : "font-medium text-gray-700 hover:bg-gray-100 hover:text-black"
              )}
            >
              {num + 1}
            </button>
          );
        })}

        {safeTotalPages > 5 ? (
          <>
            <span className="px-1 text-gray-500">…</span>
            <button
              type="button"
              onClick={() => onPageChange(safeTotalPages - 1)}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full text-xs transition-colors cursor-pointer",
                current === safeTotalPages - 1
                  ? "bg-black font-semibold text-white"
                  : "font-medium text-gray-700 hover:bg-gray-100 hover:text-black"
              )}
            >
              {safeTotalPages}
            </button>
          </>
        ) : null}

        <button
          type="button"
          aria-label="Next page"
          disabled={current >= safeTotalPages - 1}
          onClick={() => onPageChange(current + 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-50 text-gray-800 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

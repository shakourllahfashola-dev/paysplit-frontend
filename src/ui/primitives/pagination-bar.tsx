"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * 0-indexed pagination bar matching MINE's visual Pagination layout.
 */
export function PaginationBar({
  page,
  totalPages,
  shownCount,
  totalItems,
  entityLabel = "activity entries",
  onPageChange,
}: {
  page: number;
  totalPages: number;
  shownCount: number;
  totalItems: number;
  entityLabel?: string;
  onPageChange: (nextPage: number) => void;
}) {
  const safeTotalPages = Math.max(1, totalPages);
  const current = Math.min(safeTotalPages - 1, Math.max(0, page));
  const pages = Array.from({ length: Math.min(safeTotalPages, 5) }, (_, idx) => idx);

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 text-xs text-gray-700 sm:flex-row">
      <p>
        Showing {shownCount} of {totalItems.toLocaleString("en-NG")} {entityLabel}
      </p>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(0, current - 1))}
          disabled={current <= 0}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-700 hover:bg-gray-50 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-brand-600"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {pages.map((p) => {
          const active = p === current;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-600",
                active ? "bg-black text-white" : "text-gray-700 hover:bg-gray-50"
              )}
            >
              {p + 1}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeTotalPages - 1, current + 1))}
          disabled={current >= safeTotalPages - 1}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-700 hover:bg-gray-50 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-brand-600"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}

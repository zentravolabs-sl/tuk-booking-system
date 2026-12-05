"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "@/lib/pagination";

function getVisiblePageNumbers(
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  if (currentPage > 3) pages.push("ellipsis");

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (currentPage < totalPages - 2) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}

export function AdminPagination({
  pagination,
  singularLabel = "entry",
  pluralLabel = "entries",
  onPageChange,
  disabled = false
}: {
  pagination: PaginationMeta;
  singularLabel?: string;
  pluralLabel?: string;
  onPageChange?: (page: number) => void;
  disabled?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const visiblePages = getVisiblePageNumbers(
    pagination.page,
    pagination.totalPages
  );

  const handleNavigate = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;
    if (onPageChange) {
      onPageChange(nextPage);
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    if (nextPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(nextPage));
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 mt-4 border-t border-brand-forest/10">
      <p className="text-xs text-brand-dark/65 font-medium">
        Page <span className="font-bold text-brand-dark">{pagination.page}</span>{" "}
        of{" "}
        <span className="font-bold text-brand-dark">
          {pagination.totalPages}
        </span>{" "}
        • {pagination.totalCount} total{" "}
        {pagination.totalCount === 1 ? singularLabel : pluralLabel} (
        {pagination.pageSize} per page)
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={disabled || pagination.page <= 1}
          onClick={() => handleNavigate(pagination.page - 1)}
          className="px-3 py-1.5 rounded-xl border border-brand-forest/15 bg-brand-cream/60 hover:bg-brand-gold/30 text-xs font-bold text-brand-dark flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Prev</span>
        </button>

        {visiblePages.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-xs text-brand-dark/50"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              disabled={disabled || item === pagination.page}
              onClick={() => handleNavigate(item)}
              className={`min-w-[32px] h-8 px-2.5 rounded-xl text-xs font-bold transition ${
                item === pagination.page
                  ? "bg-brand-forest text-white shadow-sm"
                  : "bg-brand-cream/60 text-brand-dark hover:bg-brand-gold/30 border border-brand-forest/10"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={disabled || pagination.page >= pagination.totalPages}
          onClick={() => handleNavigate(pagination.page + 1)}
          className="px-3 py-1.5 rounded-xl border border-brand-forest/15 bg-brand-cream/60 hover:bg-brand-gold/30 text-xs font-bold text-brand-dark flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}


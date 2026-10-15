"use client";

import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CustomSelect } from "./Select";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
  showItemCount?: boolean;
  showPageSizeSelector?: boolean;
  integrated?: boolean;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  pageSizeOptions = [10, 20, 30, 50],
  onPageChange,
  onPageSizeChange,
  className,
  showItemCount = true,
  showPageSizeSelector = true,
  integrated = false,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const startItem = totalItems === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safeCurrentPage * pageSize);

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (safeCurrentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }

    if (safeCurrentPage >= totalPages - 3) {
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      "...",
      safeCurrentPage - 1,
      safeCurrentPage,
      safeCurrentPage + 1,
      "...",
      totalPages,
    ];
  };

  const pages = getPageNumbers();

  return (
    <div
      className={cn(
        integrated
          ? "flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-zinc-50/50 dark:bg-[#121215]/50 text-xs select-none border-t border-zinc-200/90 dark:border-[#27272a]"
          : "flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs text-xs select-none",
        className
      )}
    >
      {/* 1. Item Counter Information (Left) */}
      <div className="flex items-center text-zinc-500 dark:text-zinc-400">
        {showItemCount && (
          <span className="inline-flex items-center gap-1.5 flex-wrap">
            <span>Menampilkan</span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 border border-zinc-200/80 dark:border-white/10 font-mono font-semibold text-zinc-900 dark:text-white text-[11px] leading-none">
              {startItem} – {endItem}
            </span>
            <span>dari</span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 border border-zinc-200/80 dark:border-white/10 font-mono font-semibold text-zinc-900 dark:text-white text-[11px] leading-none">
              {totalItems}
            </span>
            <span>data</span>
          </span>
        )}
      </div>

      {/* 2. Controls Group (Right: Page Size Selector + Page Numbers) */}
      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4 w-full sm:w-auto">
        {showPageSizeSelector && onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span className="text-zinc-500 dark:text-zinc-400 text-xs whitespace-nowrap">
              Tampilkan:
            </span>
            <div className="w-28 sm:w-32">
              <CustomSelect
                size="sm"
                direction="up"
                value={String(pageSize)}
                onChange={(val) => {
                  const newSize = parseInt(val, 10);
                  onPageSizeChange(newSize);
                  onPageChange(1);
                }}
                options={pageSizeOptions.map((opt) => ({
                  value: String(opt),
                  label: `${opt} / hal`,
                }))}
              />
            </div>
          </div>
        )}

        {/* 3. Navigation Controls */}
        <div className="flex items-center gap-1">
        {/* First Page */}
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={safeCurrentPage <= 1}
          aria-label="Halaman Pertama"
          className="p-1.5 rounded-lg border border-zinc-200/80 dark:border-white/5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#202024] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronsLeft className="w-3.5 h-3.5" />
        </button>

        {/* Previous Page */}
        <button
          type="button"
          onClick={() => onPageChange(safeCurrentPage - 1)}
          disabled={safeCurrentPage <= 1}
          aria-label="Halaman Sebelumnya"
          className="p-1.5 rounded-lg border border-zinc-200/80 dark:border-white/5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#202024] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1 mx-1">
          {pages.map((p, idx) => {
            if (p === "...") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 py-1 text-zinc-400 font-sans text-xs select-none"
                >
                  ...
                </span>
              );
            }

            const pageNum = p as number;
            const isActive = pageNum === safeCurrentPage;

            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "min-w-8 h-8 px-2 rounded-lg font-medium text-xs transition-all cursor-pointer",
                  isActive
                    ? "bg-purple-600 text-white shadow-xs font-semibold ring-1 ring-purple-500/50"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#202024]"
                )}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* Next Page */}
        <button
          type="button"
          onClick={() => onPageChange(safeCurrentPage + 1)}
          disabled={safeCurrentPage >= totalPages}
          aria-label="Halaman Selanjutnya"
          className="p-1.5 rounded-lg border border-zinc-200/80 dark:border-white/5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#202024] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {/* Last Page */}
        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={safeCurrentPage >= totalPages}
          aria-label="Halaman Terakhir"
          className="p-1.5 rounded-lg border border-zinc-200/80 dark:border-white/5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#202024] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronsRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
  );
}

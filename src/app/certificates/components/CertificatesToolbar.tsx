"use client";

import React, { useMemo } from "react";
import { Search, X, LayoutGrid, LayoutList } from "lucide-react";
import { CustomSelect, type SelectOption } from "@/components/ui/Select";
import type { CertificateViewMode } from "../types";

export type SortCriteria = "recent" | "issuer" | "title" | "status";

export interface FilterPillItem {
  id: string;
  label: string;
  count: number;
}

export interface CertificatesToolbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortCriteria: SortCriteria;
  setSortCriteria: (sort: SortCriteria) => void;
  viewMode: CertificateViewMode;
  setViewMode: (mode: CertificateViewMode) => void;
  currentFilter: string;
  setCurrentFilter: (filter: string) => void;
  filterPills: FilterPillItem[];
  isId: boolean;
}

export function CertificatesToolbar({
  searchQuery,
  setSearchQuery,
  sortCriteria,
  setSortCriteria,
  viewMode,
  setViewMode,
  currentFilter,
  setCurrentFilter,
  filterPills,
  isId,
}: CertificatesToolbarProps) {
  const sortOptions = useMemo<SelectOption[]>(
    () => [
      { value: "recent", label: isId ? "Terbaru" : "Most Recent" },
      { value: "issuer", label: isId ? "Penerbit (A-Z)" : "Issuer (A-Z)" },
      { value: "title", label: isId ? "Judul (A-Z)" : "Title (A-Z)" },
      { value: "status", label: isId ? "Status Aktif" : "Active Status" },
    ],
    [isId]
  );

  return (
    <section aria-label="Kontrol Penyaringan" className="flex flex-col gap-4">
      {/* Search & Sorting Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input Box */}
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mono-text-muted pointer-events-none" />
          <input
            id="cert-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isId
                ? "Cari sertifikat, penerbit, nomor kredensial, atau topik..."
                : "Search certificate, issuer, credential ID, or skill..."
            }
            className="w-full pl-9 pr-9 py-2 bg-mono-surface border border-mono-border-subtle text-mono-text-primary font-sans text-xs sm:text-sm rounded-lg placeholder:text-mono-text-muted focus:outline-hidden focus:border-mono-border-strong transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-mono-text-muted hover:text-mono-text-primary rounded-full transition-colors cursor-pointer"
              title={isId ? "Hapus pencarian" : "Clear search"}
              aria-label={isId ? "Hapus pencarian" : "Clear search"}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort & View Switcher Row */}
        <div className="flex items-center gap-3 justify-between md:justify-end">
          {/* Custom Select Sort Dropdown */}
          <div className="flex items-center gap-2 min-w-[150px] sm:min-w-[180px]">
            <label
              htmlFor="sort-select"
              className="font-sans text-xs font-medium text-mono-text-muted hidden sm:inline shrink-0"
            >
              {isId ? "Urutkan:" : "Sort:"}
            </label>
            <CustomSelect
              size="sm"
              variant="monochrome"
              value={sortCriteria}
              onChange={(val) => setSortCriteria(val as SortCriteria)}
              options={sortOptions}
              placeholder={isId ? "Urutkan..." : "Sort by..."}
              className="min-w-[130px]"
            />
          </div>

          {/* View Switcher: Grid vs List */}
          <div
            role="group"
            aria-label="Tampilan Mode"
            className="flex items-center bg-mono-surface-muted p-1 rounded-lg border border-mono-border-subtle/80"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 p-2 sm:p-1.5 rounded-md flex items-center justify-center transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-mono-surface shadow-xs text-mono-text-primary"
                  : "text-mono-text-muted hover:text-mono-text-primary"
              }`}
              title={isId ? "Tampilan Kisi (Grid)" : "Grid View"}
              aria-label={isId ? "Tampilan Kisi (Grid)" : "Grid View"}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 p-2 sm:p-1.5 rounded-md flex items-center justify-center transition-all cursor-pointer ${
                viewMode === "list" || viewMode === "table"
                  ? "bg-mono-surface shadow-xs text-mono-text-primary"
                  : "text-mono-text-muted hover:text-mono-text-primary"
              }`}
              title={isId ? "Tampilan Rinci (List)" : "List View"}
              aria-label={isId ? "Tampilan Rinci (List)" : "List View"}
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div
        role="tablist"
        aria-label={isId ? "Filter kategori sertifikasi" : "Certificate category filters"}
        className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
      >
        {filterPills.map((pill) => {
          const isActive = currentFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setCurrentFilter(pill.id)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-full font-sans text-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0 border min-h-[36px] motion-reduce:transition-none ${
                isActive
                  ? "bg-mono-border-strong text-white dark:text-mono-canvas border-mono-border-strong shadow-xs font-semibold"
                  : "bg-mono-surface text-mono-text-secondary border-mono-border-subtle hover:text-mono-text-primary hover:border-mono-border-hover font-medium"
              }`}
            >
              <span>{pill.label}</span>
              <span
                className={`font-sans text-[11px] font-semibold px-1.5 py-0.2 rounded-full ${
                  isActive
                    ? "bg-white/20 dark:bg-black/20 text-current"
                    : "bg-mono-surface-muted text-mono-text-muted"
                }`}
              >
                {pill.count}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

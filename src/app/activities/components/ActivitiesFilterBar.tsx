"use client";

import React, { useEffect } from "react";
import { Search, X, LayoutGrid, GitCommitVertical, ChevronDown } from "lucide-react";
import type { ActivitySortCriteria, ActivityViewMode } from "../types";

export interface FilterCategoryItem {
  value: string;
  label: string;
  count: number;
}

export interface ActivitiesFilterBarProps {
  isId: boolean;
  viewMode: ActivityViewMode;
  setViewMode: (mode: ActivityViewMode) => void;
  filterCategories: FilterCategoryItem[];
  selectedType: string;
  setSelectedType: (type: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortCriteria: ActivitySortCriteria;
  setSortCriteria: (criteria: ActivitySortCriteria) => void;
  filteredCount: number;
  featuredCount: number;
}

export function ActivitiesFilterBar({
  isId,
  viewMode,
  setViewMode,
  filterCategories,
  selectedType,
  setSelectedType,
  searchQuery,
  setSearchQuery,
  sortCriteria,
  setSortCriteria,
  filteredCount,
}: ActivitiesFilterBarProps) {
  // Keyboard shortcut '/' to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        const input = document.getElementById("activitiesSearchInput");
        input?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <section className="flex flex-col gap-4 p-4 sm:p-5 rounded-2xl bg-mono-surface border border-mono-border-subtle font-sans shadow-xs">
      {/* Top Row: Search Input + Controls (Sort Dropdown & View Mode Switcher) */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Input with Clear Button & Keyboard Shortcut Indicator */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-mono-text-muted pointer-events-none" />
          <input
            id="activitiesSearchInput"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isId
                ? "Cari organisasi, kepanitiaan, peran, posisi, atau keahlian..."
                : "Search organization, committee, role, title, or skills..."
            }
            className="w-full bg-mono-surface-muted pl-10 pr-12 py-2.5 rounded-xl text-xs sm:text-sm text-mono-text-primary placeholder:text-mono-text-muted focus:outline-none focus:ring-1 focus:ring-mono-border-strong border border-mono-border-subtle transition-all font-sans"
          />

          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={isId ? "Hapus pencarian" : "Clear search"}
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-mono-text-muted hover:text-mono-text-primary rounded-full transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded border border-mono-border-subtle bg-mono-surface font-mono text-[10px] text-mono-text-muted pointer-events-none">
              /
            </kbd>
          )}
        </div>

        {/* Right Controls: Period Sorter + View Mode Switcher */}
        <div className="flex items-center gap-2.5 self-end lg:self-auto shrink-0">
          {/* Period Sorter Dropdown */}
          <div className="relative">
            <select
              value={sortCriteria}
              onChange={(e) => setSortCriteria(e.target.value as ActivitySortCriteria)}
              aria-label={isId ? "Urutkan kegiatan" : "Sort activities"}
              className="appearance-none bg-mono-surface-muted hover:bg-mono-border-subtle/50 text-mono-text-primary pl-3.5 pr-8 py-2.5 rounded-xl font-geist font-medium text-xs border border-mono-border-subtle cursor-pointer focus:outline-none focus:ring-1 focus:ring-mono-border-strong transition-colors"
            >
              <option value="latest">{isId ? "Periode Terbaru" : "Latest First"}</option>
              <option value="oldest">{isId ? "Periode Terlama" : "Oldest First"}</option>
              <option value="alpha">{isId ? "Abjad (A-Z)" : "Alphabetical (A-Z)"}</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-mono-text-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* View Mode Switcher (Timeline vs Grid) */}
          <div className="flex items-center p-1 rounded-xl bg-mono-surface-muted border border-mono-border-subtle">
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              title={isId ? "Tampilan Garis Waktu" : "Timeline View"}
              className={`min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 p-2 sm:px-2.5 sm:py-1 rounded-lg text-xs font-geist flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                viewMode === "timeline"
                  ? "bg-mono-surface text-mono-text-primary shadow-xs font-medium"
                  : "text-mono-text-muted hover:text-mono-text-primary"
              }`}
            >
              <GitCommitVertical className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isId ? "Garis Waktu" : "Timeline"}</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title={isId ? "Tampilan Kisi Bento" : "Bento Grid View"}
              className={`min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 p-2 sm:px-2.5 sm:py-1 rounded-lg text-xs font-geist flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-mono-surface text-mono-text-primary shadow-xs font-medium"
                  : "text-mono-text-muted hover:text-mono-text-primary"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isId ? "Kisi Bento" : "Bento Grid"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Full Category Pill Filters */}
      <div
        role="tablist"
        aria-label={isId ? "Filter kategori kegiatan" : "Activity category filters"}
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-mono-border-subtle/80"
      >
        {filterCategories.map((cat) => {
          const isActive = selectedType === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedType(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-geist whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0 min-h-[36px] motion-reduce:transition-none ${
                isActive
                  ? "bg-mono-text-primary text-mono-canvas font-semibold shadow-xs"
                  : "bg-mono-surface-muted hover:bg-mono-border-subtle text-mono-text-secondary hover:text-mono-text-primary border border-mono-border-subtle"
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive
                    ? "bg-mono-canvas/20 text-mono-canvas"
                    : "bg-mono-surface text-mono-text-muted"
                }`}
              >
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

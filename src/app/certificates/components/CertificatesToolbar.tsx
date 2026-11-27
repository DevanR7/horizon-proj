"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronDown,
  LayoutGrid,
  LayoutList,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PublicSearchBar } from "@/components/portfolio/ui";
import type { CertificateViewMode } from "../types";

export type SortCriteria = "recent" | "issuer" | "title" | "status";

export interface TypeTabItem {
  id: string;
  label: string;
  count: number;
}

export interface CountOptionItem {
  name: string;
  count: number;
}

export interface CertificatesToolbarProps {
  typeTabs: TypeTabItem[];
  currentType: string;
  setCurrentType: (type: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  categories: CountOptionItem[];
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  skills: CountOptionItem[];
  selectedSkill: string | null;
  setSelectedSkill: (skill: string | null) => void;
  sortCriteria: SortCriteria;
  setSortCriteria: (sort: SortCriteria) => void;
  viewMode: CertificateViewMode;
  setViewMode: (mode: CertificateViewMode) => void;
  filteredCount: number;
  totalCount: number;
  onResetFilters: () => void;
  isId: boolean;
}

export function CertificatesToolbar({
  typeTabs,
  currentType,
  setCurrentType,
  searchQuery,
  setSearchQuery,
  categories,
  selectedCategory,
  setSelectedCategory,
  skills,
  selectedSkill,
  setSelectedSkill,
  sortCriteria,
  setSortCriteria,
  viewMode,
  setViewMode,
  filteredCount,
  totalCount,
  onResetFilters,
  isId,
}: CertificatesToolbarProps) {
  const prefersReduced = useReducedMotion();
  const [filterOpen, setFilterOpen] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilterOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [filterOpen]);

  const sortOptions: Array<{ value: SortCriteria; label: string }> = [
    { value: "recent", label: isId ? "Terbaru" : "Most Recent" },
    { value: "issuer", label: isId ? "Penerbit (A-Z)" : "Issuer (A-Z)" },
    { value: "title", label: isId ? "Judul (A-Z)" : "Title (A-Z)" },
    { value: "status", label: isId ? "Status Aktif" : "Active Status" },
  ];

  const activeAdvancedCount =
    (selectedCategory ? 1 : 0) +
    (selectedSkill ? 1 : 0) +
    (sortCriteria !== "recent" ? 1 : 0);

  const hasActiveFilters = Boolean(
    currentType !== "all" ||
      selectedCategory ||
      selectedSkill ||
      searchQuery.trim() ||
      sortCriteria !== "recent"
  );

  return (
    <section aria-label={isId ? "Kontrol Filter Kredensial" : "Credential Filters"} className="space-y-3">
      {/* Single-Row Editorial Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 pb-3 border-b border-mono-border-subtle">
        {/* Underline Category Tabs */}
        <LayoutGroup id="certificate-tabs">
          <div
            role="tablist"
            aria-label={isId ? "Jenis kredensial" : "Credential type"}
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none py-0.5"
          >
            {typeTabs.map((tab) => {
              const isActive = currentType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCurrentType(tab.id)}
                  className={`relative pb-2.5 pt-1 px-2.5 sm:px-3 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-sky-600 dark:focus-visible:text-sky-400 ${
                    isActive
                      ? "text-slate-900 dark:text-white font-semibold"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 font-medium"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[11px] font-geist tabular-nums leading-none transition-colors ${
                      isActive
                        ? "bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300 font-semibold"
                        : "bg-mono-surface-muted text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {tab.count}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="certificate-category-underline"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 450, damping: 35 }
                      }
                      className="absolute bottom-0 left-1.5 right-1.5 h-[2px] bg-sky-600 dark:bg-sky-400 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Right Controls: Search + Combined Filter/Sort Popover + View Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 w-full xl:w-auto">
          <div className="flex-1 sm:w-56 xl:w-64 min-w-[180px]">
            <PublicSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={
                isId
                  ? "Cari sertifikat, penerbit, ID..."
                  : "Search credential, issuer, ID..."
              }
            />
          </div>

          {/* Combined Domain + Skill + Sort Popover (only 1 overlay surface) */}
          <div ref={filterMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-expanded={filterOpen}
              aria-haspopup="dialog"
              className={`inline-flex items-center gap-2 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-full border text-xs font-geist font-medium transition-colors cursor-pointer ${
                activeAdvancedCount > 0
                  ? "bg-sky-500/10 border-sky-500/40 text-sky-700 dark:text-sky-300"
                  : "bg-mono-surface border-mono-border-subtle hover:border-mono-border-hover text-slate-700 dark:text-slate-200"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isId ? "Filter & Urut" : "Filter & Sort"}</span>
              {activeAdvancedCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-geist tabular-nums leading-none">
                  {activeAdvancedCount}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                  filterOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {filterOpen && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: prefersReduced ? 0 : 0.16, ease: "easeOut" }}
                  className="absolute right-0 mt-2 w-64 max-h-88 overflow-y-auto scrollbar-thin rounded-2xl bg-white dark:bg-slate-900 border border-mono-border-subtle shadow-xl p-2 z-40"
                >
                  {/* Sort Order */}
                  <div className="mb-2">
                    <div className="px-2.5 py-1 text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {isId ? "Urutan" : "Sort By"}
                    </div>
                    {sortOptions.map((opt) => {
                      const selected = sortCriteria === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSortCriteria(opt.value)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-sans transition-colors cursor-pointer ${
                            selected
                              ? "bg-sky-500/12 text-sky-700 dark:text-sky-300 font-semibold"
                              : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Category Domains */}
                  {categories.length > 0 && (
                    <div className="pt-2 mb-2 border-t border-mono-border-subtle">
                      <div className="px-2.5 py-1 text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {isId ? "Domain Topik" : "Domain"}
                      </div>
                      {categories.map((cat) => {
                        const selected =
                          selectedCategory?.toLowerCase() === cat.name.toLowerCase();
                        return (
                          <button
                            key={cat.name}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(selected ? null : cat.name);
                              setFilterOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-sans transition-colors cursor-pointer ${
                              selected
                                ? "bg-sky-500/12 text-sky-700 dark:text-sky-300 font-semibold"
                                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                            }`}
                          >
                            <span className="truncate">{cat.name}</span>
                            <span className="flex items-center gap-1.5 font-geist tabular-nums text-[11px] opacity-75">
                              {cat.count}
                              {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Top Skills */}
                  {skills.length > 0 && (
                    <div className="pt-2 border-t border-mono-border-subtle">
                      <div className="px-2.5 py-1 text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {isId ? "Kompetensi" : "Competencies"}
                      </div>
                      {skills.slice(0, 12).map((skill) => {
                        const selected =
                          selectedSkill?.toLowerCase() === skill.name.toLowerCase();
                        return (
                          <button
                            key={skill.name}
                            type="button"
                            onClick={() => {
                              setSelectedSkill(selected ? null : skill.name);
                              setFilterOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-sans transition-colors cursor-pointer ${
                              selected
                                ? "bg-sky-500/12 text-sky-700 dark:text-sky-300 font-semibold"
                                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                            }`}
                          >
                            <span className="truncate">{skill.name}</span>
                            <span className="flex items-center gap-1.5 font-geist tabular-nums text-[11px] opacity-75">
                              {skill.count}
                              {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Grid vs Ledger View Switcher */}
          <div
            role="group"
            aria-label={isId ? "Mode tampilan" : "View mode"}
            className="flex items-center bg-mono-surface-muted p-1 rounded-full border border-mono-border-subtle shrink-0"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label={isId ? "Tampilan Kisi (Grid)" : "Grid View"}
              title={isId ? "Tampilan Kisi" : "Grid View"}
              className={`min-h-[40px] min-w-[40px] sm:min-h-[32px] sm:min-w-[32px] p-1.5 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-mono-surface text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list" || viewMode === "table"}
              aria-label={isId ? "Tampilan Daftar Arsip" : "Ledger View"}
              title={isId ? "Tampilan Daftar Arsip" : "Ledger View"}
              className={`min-h-[40px] min-w-[40px] sm:min-h-[32px] sm:min-w-[32px] p-1.5 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                viewMode === "list" || viewMode === "table"
                  ? "bg-mono-surface text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <LayoutList className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Pill Strip (Shown only when user filters) */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2 rounded-2xl bg-mono-surface border border-mono-border-subtle text-xs text-slate-700 dark:text-slate-300">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-geist tabular-nums text-slate-600 dark:text-slate-400">
              {isId
                ? `Menampilkan ${filteredCount} dari ${totalCount} kredensial`
                : `Showing ${filteredCount} of ${totalCount} credentials`}
            </span>

            {selectedCategory && (
              <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-mono-surface-muted border border-mono-border-subtle text-xs font-geist font-medium">
                <span>{selectedCategory}</span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  aria-label={isId ? `Hapus filter ${selectedCategory}` : `Remove ${selectedCategory} filter`}
                  className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </span>
            )}

            {selectedSkill && (
              <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/25 text-xs font-geist text-sky-700 dark:text-sky-300">
                <span>{selectedSkill}</span>
                <button
                  type="button"
                  onClick={() => setSelectedSkill(null)}
                  aria-label={isId ? `Hapus filter ${selectedSkill}` : `Remove ${selectedSkill} filter`}
                  className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-mono-surface-muted border border-mono-border-subtle text-xs font-sans">
                <span>&ldquo;{searchQuery}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={isId ? "Hapus pencarian" : "Clear search"}
                  className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-xs font-geist font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer ml-auto min-h-[36px] sm:min-h-0"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>{isId ? "Reset filter" : "Clear filters"}</span>
          </button>
        </div>
      )}
    </section>
  );
}

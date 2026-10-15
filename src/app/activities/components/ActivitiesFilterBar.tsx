"use client";

import React from "react";
import { Search, X } from "lucide-react";

export interface FilterCategoryItem {
  value: string;
  label: string;
  count: number;
}

export interface ActivitiesFilterBarProps {
  isId: boolean;
  viewMode: "stream" | "grouped";
  setViewMode: (mode: "stream" | "grouped") => void;
  filterCategories: FilterCategoryItem[];
  selectedType: string;
  setSelectedType: (type: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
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
}: ActivitiesFilterBarProps) {
  return (
    <>
      {/* Section Header & View Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 sm:pb-6 border-b border-stone-200/80 dark:border-[#2E2A27]">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
            {isId ? "MODEL ACTIVITY TIMELINE" : "ACTIVITY TIMELINE MODEL"}
          </span>
          <h2 className="font-geist text-2xl sm:text-3xl font-bold text-[#1e1b19] dark:text-white mt-1">
            {isId ? "Garis Waktu Rekam Jejak Aktivitas" : "Chronological Activity Timeline"}
          </h2>
        </div>

        {/* View Mode Toggle: Stream vs Grouped */}
        <div className="flex items-center gap-2 self-start md:self-auto bg-stone-100 dark:bg-[#201d1b] p-1 rounded-xl border border-stone-200/80 dark:border-[#2E2A27]">
          <button
            type="button"
            onClick={() => setViewMode("stream")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              viewMode === "stream"
                ? "bg-[#C29B72] text-[#141211] font-semibold shadow-xs"
                : "text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white"
            }`}
          >
            {isId ? "Garis Waktu Penuh" : "Chronological Stream"}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grouped")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              viewMode === "grouped"
                ? "bg-[#C29B72] text-[#141211] font-semibold shadow-xs"
                : "text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white"
            }`}
          >
            {isId ? "Per Kategori" : "Grouped by Category"}
          </button>
        </div>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {filterCategories.map((cat) => {
            const isSelected = selectedType === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setSelectedType(cat.value)}
                className={`group flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "bg-[#C29B72] text-[#141211] font-semibold shadow-md shadow-[#C29B72]/20"
                    : "bg-white/80 dark:bg-[#1C1917]/80 text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white border border-stone-200/80 dark:border-[#2E2A27]"
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                    isSelected
                      ? "bg-black/15 text-[#141211]"
                      : "bg-stone-200/70 dark:bg-[#2E2A27] text-stone-600 dark:text-[#A8A29E]"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isId ? "Cari kegiatan, peran..." : "Search activity or role..."}
            className="w-full pl-9 pr-8 py-1.5 rounded-xl text-xs bg-white/70 dark:bg-[#1C1917]/70 border border-stone-200/80 dark:border-[#2E2A27] text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:border-[#C29B72] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}

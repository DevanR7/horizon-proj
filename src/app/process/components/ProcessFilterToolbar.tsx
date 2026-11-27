"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, X } from "lucide-react";
import type { ProcessViewMode } from "../types";

interface ProcessFilterToolbarProps {
  viewMode: ProcessViewMode;
  onViewModeChange: (mode: ProcessViewMode) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalSteps: number;
  filteredCount: number;
  isId: boolean;
  activeStudioStepNumber?: string;
  onSelectStage?: (stepNumber: string) => void;
}

export function ProcessFilterToolbar({
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  totalSteps,
  filteredCount,
  isId,
  activeStudioStepNumber = "01",
  onSelectStage,
}: ProcessFilterToolbarProps) {
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(Boolean(searchQuery));
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus input automatically when search is opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const STAGES = [
    { num: "01", label: isId ? "Riset" : "Discovery" },
    { num: "02", label: isId ? "Arsitektur" : "Architecture" },
    { num: "03", label: isId ? "Implementasi" : "Build" },
    { num: "04", label: isId ? "Optimasi" : "Release" },
  ];

  const QUICK_STACK = ["Figma", "Prisma", "TypeScript", "Docker"];

  return (
    <div className="w-full space-y-3 pb-6 sm:pb-8 border-b border-slate-200/80 dark:border-slate-800 font-sans">
      {/* ─── Top Row: Lifecycle Stage Gates (Left) + Architectural View Switcher (Right) ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        {/* Left: Stage Gate Protocol & Direct Jumpers */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1 -my-1">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-slate-500 shrink-0 select-none mr-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
            <span>{isId ? "FASE GATES" : "PHASE GATES"}</span>
          </div>

          {/* Precision Stage Pills */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 shrink-0">
            {STAGES.map((stg) => {
              const isActive = viewMode === "studio" && activeStudioStepNumber === stg.num;
              return (
                <button
                  key={stg.num}
                  type="button"
                  onClick={() => onSelectStage?.(stg.num)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isActive
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/80 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="opacity-50 mr-1">{stg.num}</span>
                  <span>{stg.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sleek Tool Filter Trigger (Expandable, zero clutter by default) */}
          <button
            type="button"
            onClick={() => setIsSearchOpen((prev) => !prev)}
            aria-expanded={isSearchOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              isSearchOpen || searchQuery
                ? "border-sky-500/60 bg-sky-50/70 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-medium"
                : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
            title={isId ? "Cari Alat & Metodologi" : "Filter Tools & Practices"}
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isId ? "Filter Stack" : "Filter Stack"}</span>
            {searchQuery && (
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
            )}
          </button>
        </div>

        {/* Right: Architectural Monospace View Switcher */}
        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <div
            role="tablist"
            aria-label={isId ? "Pilihan mode tampilan proses" : "Process view switcher"}
            className="inline-flex items-center p-1 rounded-lg border border-slate-200/90 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70"
          >
            {/* 1. Pipeline Flow */}
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "timeline"}
              onClick={() => onViewModeChange("timeline")}
              className={`relative px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                viewMode === "timeline"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className="text-[10px] opacity-40">01</span>
                <span>{isId ? "Pipeline" : "Pipeline"}</span>
              </span>
            </button>

            {/* 2. Studio Workbench */}
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "studio"}
              onClick={() => onViewModeChange("studio")}
              className={`relative px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                viewMode === "studio"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className="text-[10px] opacity-40">02</span>
                <span>{isId ? "Studio" : "Studio"}</span>
              </span>
            </button>

            {/* 3. System Matrix */}
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "matrix"}
              onClick={() => onViewModeChange("matrix")}
              className={`relative px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                viewMode === "matrix"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className="text-[10px] opacity-40">03</span>
                <span>{isId ? "Matriks" : "Matrix"}</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── Expandable On-Demand Command Filter Prompt ─── */}
      <AnimatePresence>
        {(isSearchOpen || searchQuery) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Monospace Query Field */}
              <div className="relative flex-1">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-slate-500 dark:text-slate-400 select-none">
                  $ filter:
                </div>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={
                    isId
                      ? "Ketik alat/metode (contoh: Prisma, Docker, Figma)..."
                      : "Type tool or practice (e.g. Prisma, Docker, Figma)..."
                  }
                  className="w-full pl-20 pr-8 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/20 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label={isId ? "Hapus filter pencarian" : "Clear search filter"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Tech Tokens for 1-Click Filtering */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                  {isId ? "Saran:" : "Suggest:"}
                </span>
                {QUICK_STACK.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onSearchChange(item)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      searchQuery.toLowerCase() === item.toLowerCase()
                        ? "bg-sky-500 text-white font-semibold"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {item}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    onSearchChange("");
                    setIsSearchOpen(false);
                  }}
                  className="text-[11px] font-mono text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 underline ml-1 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 rounded"
                >
                  {isId ? "Tutup" : "Close"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ProcessFilterToolbar;

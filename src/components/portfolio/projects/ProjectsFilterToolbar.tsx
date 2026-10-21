"use client";

import React, { useMemo } from "react";
import { motion } from "motion/react";
import { LayoutGrid, Rows3, X, SlidersHorizontal, Sparkles } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import {
  PublicSearchBar,
  PublicSegmentedControl,
  PublicPillFilter,
  PillFilterItem,
} from "@/components/portfolio/ui";

export interface ProjectsFilterToolbarProps {
  projectsCount: number;
  filteredCount?: number;
  allCategories: string[];
  activeCategoryTab: string;
  setActiveCategoryTab: (tab: string) => void;
  getCategoryCount: (cat: string) => number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  viewMode: "grid" | "showcase";
  setViewMode: (mode: "grid" | "showcase") => void;
  allTechStacks: string[];
  selectedTech: string | null;
  setSelectedTech: (tech: string | null) => void;
}

export function ProjectsFilterToolbar({
  projectsCount,
  filteredCount,
  allCategories,
  activeCategoryTab,
  setActiveCategoryTab,
  getCategoryCount,
  searchQuery,
  setSearchQuery,
  viewMode,
  setViewMode,
  allTechStacks,
  selectedTech,
  setSelectedTech,
}: ProjectsFilterToolbarProps) {
  const { t, language } = useLanguage();
  const isId = language === "id";

  const hasActiveFilters = Boolean(
    activeCategoryTab !== "ALL" || selectedTech || searchQuery.trim()
  );

  // Convert tech stacks to PillFilterItem format
  const techFilterItems: PillFilterItem[] = useMemo(() => {
    return allTechStacks.map((tech) => ({
      id: tech,
      label: tech,
    }));
  }, [allTechStacks]);

  const viewModeOptions = [
    {
      id: "grid" as const,
      icon: LayoutGrid,
      tooltip: isId ? "Tampilan Kisi (Grid)" : "Grid View",
    },
    {
      id: "showcase" as const,
      icon: Rows3,
      tooltip: isId ? "Tampilan Pameran (Showcase)" : "Showcase View",
    },
  ];

  const handleResetAll = () => {
    setActiveCategoryTab("ALL");
    setSelectedTech(null);
    setSearchQuery("");
  };

  return (
    <div className="space-y-4 mb-8 sm:mb-10">
      {/* 
        LEVEL 1: CATEGORIES & CONTROLS CLUSTER
        Clean split layout:
        - Left: Category switcher tabs with smooth underline
        - Right: Pill search bar + Pill view switcher (non-boxy)
      */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-stone-200/80 dark:border-[#2E2A27]">
        {/* Category Tabs Strip */}
        <div className="flex items-center gap-1 sm:gap-3 overflow-x-auto scrollbar-none py-1">
          {/* All Category Tab */}
          <button
            type="button"
            onClick={() => setActiveCategoryTab("ALL")}
            className={`relative pb-2.5 pt-1 px-2.5 sm:px-3 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer ${
              activeCategoryTab === "ALL"
                ? "text-[#1e1b19] dark:text-[#F5F2EB] font-semibold"
                : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 font-medium"
            }`}
          >
            <span>
              <Trans>{t.casesPage.tabAll}</Trans>
            </span>
            <span
              className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none transition-colors ${
                activeCategoryTab === "ALL"
                  ? "bg-[#C29B72]/15 text-[#8f663c] dark:bg-[#C29B72]/20 dark:text-[#e9bf93] font-semibold"
                  : "bg-stone-100 dark:bg-[#1C1917] text-stone-500 dark:text-stone-400"
              }`}
            >
              {projectsCount}
            </span>
            {activeCategoryTab === "ALL" && (
              <motion.div
                layoutId="projects-category-underline"
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
                className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-[#C29B72] dark:bg-[#e9bf93] rounded-full shadow-[0_0_10px_rgba(194,155,114,0.4)]"
              />
            )}
          </button>

          {/* Dynamic Category Tabs */}
          {allCategories.map((cat) => {
            const isSelected = activeCategoryTab.toLowerCase() === cat.toLowerCase();
            const count = getCategoryCount(cat);

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategoryTab(isSelected ? "ALL" : cat)}
                className={`relative pb-2.5 pt-1 px-2.5 sm:px-3 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer ${
                  isSelected
                    ? "text-[#1e1b19] dark:text-[#F5F2EB] font-semibold"
                    : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 font-medium"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none transition-colors ${
                    isSelected
                      ? "bg-[#C29B72]/15 text-[#8f663c] dark:bg-[#C29B72]/20 dark:text-[#e9bf93] font-semibold"
                      : "bg-stone-100 dark:bg-[#1C1917] text-stone-500 dark:text-stone-400"
                  }`}
                >
                  {count}
                </span>
                {isSelected && (
                  <motion.div
                    layoutId="projects-category-underline"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute bottom-0 left-1 right-1 h-[2.5px] bg-[#C29B72] dark:bg-[#e9bf93] rounded-full shadow-[0_0_10px_rgba(194,155,114,0.4)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Professional Controls Cluster: Search & Segmented Switcher */}
        <div className="flex items-center gap-2.5 shrink-0 w-full lg:w-auto">
          {/* Pill-shaped, Non-boxy Search Bar */}
          <div className="flex-1 lg:w-64 xl:w-72">
            <PublicSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t.casesPage.searchPlaceholder}
            />
          </div>

          {/* Pill View Mode Switcher */}
          <PublicSegmentedControl
            options={viewModeOptions}
            value={viewMode}
            onChange={(m) => setViewMode(m as "grid" | "showcase")}
            layoutId="projects-view-mode-pill"
          />
        </div>
      </div>

      {/* 
        LEVEL 2: TECH STACK PILL STRIP
        Smooth rounded-full pills, no boxy rectangular buttons
      */}
      {allTechStacks.length > 0 && (
        <div className="flex items-center gap-3 w-full pt-1">
          <div className="flex items-center gap-1.5 text-stone-400 dark:text-stone-500 shrink-0 select-none">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="text-[11px] font-geist font-medium uppercase tracking-wider hidden sm:inline">
              {isId ? "Teknologi:" : "Stack:"}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <PublicPillFilter
              items={techFilterItems}
              selectedId={selectedTech}
              onSelect={setSelectedTech}
              allLabel={isId ? "Semua Teknologi" : "All Stack"}
            />
          </div>
        </div>
      )}

      {/* 
        LEVEL 3: ACTIVE FILTERS FEEDBACK & RESET
        Displays clean status feedback when filters are engaged
      */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2 rounded-2xl bg-[#C29B72]/5 dark:bg-[#C29B72]/10 border border-[#C29B72]/15 text-xs text-stone-600 dark:text-stone-300">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400">
              {typeof filteredCount === "number" ? (
                isId ? (
                  `Menampilkan ${filteredCount} dari ${projectsCount} proyek`
                ) : (
                  `Showing ${filteredCount} of ${projectsCount} projects`
                )
              ) : (
                isId ? "Filter aktif:" : "Active filters:"
              )}
            </span>

            {activeCategoryTab !== "ALL" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white dark:bg-[#1C1917] border border-stone-200/80 dark:border-stone-800 text-[11px] font-medium text-stone-800 dark:text-stone-200">
                <span>{activeCategoryTab}</span>
                <button
                  type="button"
                  onClick={() => setActiveCategoryTab("ALL")}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedTech && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white dark:bg-[#1C1917] border border-stone-200/80 dark:border-stone-800 text-[11px] font-mono text-[#8f663c] dark:text-[#e9bf93]">
                <span>{selectedTech}</span>
                <button
                  type="button"
                  onClick={() => setSelectedTech(null)}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white dark:bg-[#1C1917] border border-stone-200/80 dark:border-stone-800 text-[11px] font-medium text-stone-800 dark:text-stone-200">
                <span>&ldquo;{searchQuery}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            className="text-[11px] font-geist font-semibold text-[#8f663c] dark:text-[#e9bf93] hover:underline cursor-pointer ml-auto"
          >
            {isId ? "Reset semua filter" : "Clear all filters"}
          </button>
        </div>
      )}
    </div>
  );
}

export default ProjectsFilterToolbar;

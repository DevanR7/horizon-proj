"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutGrid,
  LayoutTemplate,
  List,
  X,
  SlidersHorizontal,
  Check,
  ChevronDown,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";
import type { ProjectViewMode } from "./types";
import {
  PublicSearchBar,
  PublicSegmentedControl,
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
  viewMode: ProjectViewMode;
  setViewMode: (mode: ProjectViewMode) => void;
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
  const [stackOpen, setStackOpen] = useState(false);
  const stackRef = useRef<HTMLDivElement>(null);

  const hasActiveFilters = Boolean(
    activeCategoryTab !== "ALL" || selectedTech || searchQuery.trim()
  );

  useEffect(() => {
    if (!stackOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (stackRef.current && !stackRef.current.contains(e.target as Node)) {
        setStackOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStackOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [stackOpen]);

  const viewModeOptions = [
    {
      id: "bento" as const,
      icon: LayoutTemplate,
      tooltip: isId ? "Showcase Bento (Editorial)" : "Bento Showcase",
    },
    {
      id: "grid" as const,
      icon: LayoutGrid,
      tooltip: isId ? "Tampilan Kisi (Grid)" : "Grid View",
    },
    {
      id: "matrix" as const,
      icon: List,
      tooltip: isId ? "Indeks Rekayasa" : "Engineering Index",
    },
  ];

  const handleResetAll = () => {
    setActiveCategoryTab("ALL");
    setSelectedTech(null);
    setSearchQuery("");
  };

  return (
    <div className="space-y-3 mb-7 sm:mb-9">
      {/* Compact Single-Tier Toolbar: Category Tabs + Search + Stack Dropdown + View Switcher */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 pb-3 border-b border-mono-border-subtle">
        {/* Category Tabs Strip */}
        <div
          role="tablist"
          aria-label={isId ? "Filter kategori karya proyek" : "Project category tabs"}
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none py-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategoryTab === "ALL"}
            tabIndex={activeCategoryTab === "ALL" ? 0 : -1}
            onClick={() => setActiveCategoryTab("ALL")}
            className={`relative pb-2.5 pt-1 px-2.5 sm:px-3 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-sky-600 dark:focus-visible:text-sky-400 ${
              activeCategoryTab === "ALL"
                ? "text-slate-900 dark:text-white font-semibold"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 font-medium"
            }`}
          >
            <span>
              <Trans>{t.casesPage.tabAll}</Trans>
            </span>
            <span
              className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[11px] font-geist tabular-nums leading-none transition-colors ${
                activeCategoryTab === "ALL"
                  ? "bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300 font-semibold"
                  : "bg-mono-surface-muted text-slate-600 dark:text-slate-400"
              }`}
            >
              {projectsCount}
            </span>
            {activeCategoryTab === "ALL" && (
              <motion.div
                layoutId="projects-category-underline"
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
                className="absolute bottom-0 left-1.5 right-1.5 h-[2px] bg-sky-600 dark:bg-sky-400 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.35)] motion-reduce:transition-none"
              />
            )}
          </button>

          {allCategories.map((cat) => {
            const isSelected = activeCategoryTab.toLowerCase() === cat.toLowerCase();
            const count = getCategoryCount(cat);

            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveCategoryTab(isSelected ? "ALL" : cat)}
                className={`relative pb-2.5 pt-1 px-2.5 sm:px-3 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-sky-600 dark:focus-visible:text-sky-400 ${
                  isSelected
                    ? "text-slate-900 dark:text-white font-semibold"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 font-medium"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[11px] font-geist tabular-nums leading-none transition-colors ${
                    isSelected
                      ? "bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300 font-semibold"
                      : "bg-mono-surface-muted text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
                {isSelected && (
                  <motion.div
                    layoutId="projects-category-underline"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute bottom-0 left-1.5 right-1.5 h-[2px] bg-sky-600 dark:bg-sky-400 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.35)] motion-reduce:transition-none"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Controls Cluster: Search + Compact Stack Popover + View Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 w-full xl:w-auto">
          <div className="flex-1 sm:w-56 xl:w-64 min-w-[180px]">
            <PublicSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={t.casesPage.searchPlaceholder}
            />
          </div>

          {allTechStacks.length > 0 && (
            <div ref={stackRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setStackOpen((prev) => !prev)}
                aria-expanded={stackOpen}
                aria-haspopup="listbox"
                className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-full border text-xs font-geist font-medium transition-colors cursor-pointer ${
                  selectedTech
                    ? "bg-sky-500/10 border-sky-500/40 text-sky-700 dark:text-sky-300"
                    : "bg-mono-surface border-mono-border-subtle hover:border-mono-border-hover text-slate-700 dark:text-slate-200"
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="max-w-[110px] truncate">
                  {selectedTech || (isId ? "Teknologi" : "Tech Stack")}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                    stackOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {stackOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    role="listbox"
                    aria-label={isId ? "Pilih teknologi" : "Select technology stack"}
                    className="absolute right-0 mt-2 w-60 max-h-72 overflow-y-auto scrollbar-thin rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-mono-border-subtle shadow-xl p-1.5 z-40"
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={!selectedTech}
                      onClick={() => {
                        setSelectedTech(null);
                        setStackOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-geist transition-colors cursor-pointer ${
                        !selectedTech
                          ? "bg-sky-500/12 text-sky-700 dark:text-sky-300 font-semibold"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <span>{isId ? "Semua Teknologi" : "All Tech Stacks"}</span>
                      {!selectedTech && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>

                    <div className="my-1 border-t border-mono-border-subtle" />

                    {allTechStacks.map((tech) => {
                      const active = selectedTech?.toLowerCase() === tech.toLowerCase();
                      return (
                        <button
                          key={tech}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setSelectedTech(active ? null : tech);
                            setStackOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-sans transition-colors cursor-pointer ${
                            active
                              ? "bg-sky-500/12 text-sky-700 dark:text-sky-300 font-semibold"
                              : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                          }`}
                        >
                          <span className="truncate">{tech}</span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <PublicSegmentedControl
            options={viewModeOptions}
            value={viewMode}
            onChange={(m) => setViewMode(m as ProjectViewMode)}
            layoutId="projects-view-mode-pill"
          />
        </div>
      </div>

      {/* Slim Active Filter Status Bar (Visible ONLY when filters are active) */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2 rounded-2xl bg-mono-surface border border-mono-border-subtle text-xs text-slate-700 dark:text-slate-300">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-geist tabular-nums text-slate-600 dark:text-slate-400">
              {typeof filteredCount === "number" ? (
                isId
                  ? `Menampilkan ${filteredCount} dari ${projectsCount} proyek`
                  : `Showing ${filteredCount} of ${projectsCount} projects`
              ) : (
                isId ? "Filter aktif:" : "Active filters:"
              )}
            </span>

            {activeCategoryTab !== "ALL" && (
              <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-mono-surface-muted border border-mono-border-subtle text-xs font-geist font-medium text-slate-800 dark:text-slate-200">
                <span>{activeCategoryTab}</span>
                <button
                  type="button"
                  onClick={() => setActiveCategoryTab("ALL")}
                  aria-label={isId ? `Hapus filter kategori ${activeCategoryTab}` : `Remove ${activeCategoryTab} category filter`}
                  className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedTech && (
              <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/25 text-xs font-geist text-sky-700 dark:text-sky-300">
                <span>{selectedTech}</span>
                <button
                  type="button"
                  onClick={() => setSelectedTech(null)}
                  aria-label={isId ? `Hapus filter teknologi ${selectedTech}` : `Remove ${selectedTech} tech filter`}
                  className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-mono-surface-muted border border-mono-border-subtle text-xs font-sans text-slate-800 dark:text-slate-200">
                <span>&ldquo;{searchQuery}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={isId ? "Hapus pencarian" : "Clear search query"}
                  className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            className="text-xs font-geist font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer ml-auto"
          >
            {isId ? "Reset filter" : "Clear filters"}
          </button>
        </div>
      )}
    </div>
  );
}

export default ProjectsFilterToolbar;

"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Search,
  X,
  LayoutGrid,
  Rows3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

export interface ProjectsFilterToolbarProps {
  projectsCount: number;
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
  const { t } = useLanguage();

  // Horizontal Tech Scroll State & Ref
  const techScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollTechLeft, setCanScrollTechLeft] = useState(false);
  const [canScrollTechRight, setCanScrollTechRight] = useState(false);
  const [isTechDragging, setIsTechDragging] = useState(false);
  const [techStartX, setTechStartX] = useState(0);
  const [techScrollStart, setTechScrollStart] = useState(0);

  // Horizontal Category Scroll Ref
  const catScrollRef = useRef<HTMLDivElement>(null);

  const checkTechScroll = () => {
    const el = techScrollRef.current;
    if (el) {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setCanScrollTechLeft(scrollLeft > 4);
      setCanScrollTechRight(scrollLeft < scrollWidth - clientWidth - 4);
    }
  };

  useEffect(() => {
    checkTechScroll();
    const handleResize = () => checkTechScroll();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [allTechStacks]);

  const handleScrollTech = (offset: number) => {
    if (techScrollRef.current) {
      techScrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
      setTimeout(checkTechScroll, 250);
    }
  };

  const handleTechWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY !== 0 && techScrollRef.current) {
      techScrollRef.current.scrollLeft += e.deltaY;
      checkTechScroll();
    }
  };

  const handleTechMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!techScrollRef.current) return;
    setIsTechDragging(true);
    setTechStartX(e.pageX - techScrollRef.current.offsetLeft);
    setTechScrollStart(techScrollRef.current.scrollLeft);
  };

  const handleTechMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isTechDragging || !techScrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - techScrollRef.current.offsetLeft;
    const walk = (x - techStartX) * 1.5;
    techScrollRef.current.scrollLeft = techScrollStart - walk;
    checkTechScroll();
  };

  const handleTechMouseUp = () => {
    setIsTechDragging(false);
  };

  const handleCatWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY !== 0 && catScrollRef.current) {
      catScrollRef.current.scrollLeft += e.deltaY;
    }
  };

  return (
    <div className="space-y-4 mb-8 sm:mb-12">
      {/* Row A: Category Filter Tabs (Underline Switcher) & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
        {/* Main Category Underline Tabs (Dynamic from Database Projects) */}
        <div
          ref={catScrollRef}
          onWheel={handleCatWheel}
          className="flex items-center gap-2 sm:gap-6 overflow-x-auto max-w-full scrollbar-none -mb-px"
        >
          <button
            type="button"
            onClick={() => setActiveCategoryTab("ALL")}
            className={`relative pb-3 pt-1 px-1 sm:px-2 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer ${
              activeCategoryTab === "ALL"
                ? "text-[#1e1b19] dark:text-[#F5F2EB] font-semibold"
                : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 font-medium"
            }`}
          >
            <span><Trans>{t.casesPage.tabAll}</Trans></span>
            <span
              className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none transition-colors ${
                activeCategoryTab === "ALL"
                  ? "bg-[#C29B72]/15 text-[#8f663c] dark:bg-[#C29B72]/20 dark:text-[#e9bf93] font-semibold"
                  : "bg-stone-100 dark:bg-[#141211] text-stone-500 dark:text-stone-400"
              }`}
            >
              {projectsCount}
            </span>
            {activeCategoryTab === "ALL" && (
              <motion.div
                layoutId="public-works-tab-underline"
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
                className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C29B72] dark:bg-[#e9bf93] rounded-full shadow-[0_0_12px_rgba(194,155,114,0.5)] z-10"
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
                onClick={() => setActiveCategoryTab(isSelected ? "ALL" : cat)}
                className={`relative pb-3 pt-1 px-1 sm:px-2 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer ${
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
                      : "bg-stone-100 dark:bg-[#141211] text-stone-500 dark:text-stone-400"
                  }`}
                >
                  {count}
                </span>
                {isSelected && (
                  <motion.div
                    layoutId="public-works-tab-underline"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C29B72] dark:bg-[#e9bf93] rounded-full shadow-[0_0_12px_rgba(194,155,114,0.5)] z-10"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Search & Layout View Mode Switcher */}
        <div className="flex items-center gap-2.5 pb-2.5 shrink-0">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.casesPage.searchPlaceholder}
              className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-white/80 dark:bg-[#1C1917]/75 border border-stone-200/80 dark:border-[#2E2A27] text-xs text-stone-800 dark:text-stone-200 placeholder:text-stone-400 focus:outline-hidden focus:border-[#C29B72] focus:ring-2 focus:ring-[#C29B72]/20 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-stone-100/90 dark:bg-[#1C1917] border border-stone-200/80 dark:border-[#2E2A27]">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid View"
              className={`p-1.5 rounded-md transition-all ${
                viewMode === "grid"
                  ? "bg-white dark:bg-[#292524] text-[#8f663c] dark:text-[#e9bf93] shadow-xs"
                  : "text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("showcase")}
              aria-label="Panoramic Showcase View"
              className={`p-1.5 rounded-md transition-all ${
                viewMode === "showcase"
                  ? "bg-white dark:bg-[#292524] text-[#8f663c] dark:text-[#e9bf93] shadow-xs"
                  : "text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row B: Tech Stack Chips Filter with Left/Right Scroll Controls & Mousewheel/Drag */}
      <div className="relative flex items-center gap-2.5 w-full">
        {/* Label */}
        <span className="text-[11px] font-geist font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 shrink-0 select-none">
          Tech:
        </span>

        {/* Left Scroll Arrow */}
        {canScrollTechLeft && (
          <button
            type="button"
            onClick={() => handleScrollTech(-180)}
            aria-label="Scroll tech left"
            className="p-1 rounded-md bg-white dark:bg-[#1C1917] border border-stone-200 dark:border-[#2E2A27] text-stone-600 dark:text-stone-300 shadow-xs hover:border-[#C29B72]/50 hover:text-[#C29B72] transition-all shrink-0 cursor-pointer z-10"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Scrollable Chips Track */}
        <div
          ref={techScrollRef}
          onScroll={checkTechScroll}
          onWheel={handleTechWheel}
          onMouseDown={handleTechMouseDown}
          onMouseMove={handleTechMouseMove}
          onMouseUp={handleTechMouseUp}
          onMouseLeave={handleTechMouseUp}
          className={`flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5 text-xs select-none scroll-smooth scrollbar-thin scrollbar-thumb-stone-300 dark:scrollbar-thumb-stone-700/60 scrollbar-track-transparent ${
            isTechDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <button
            type="button"
            onClick={() => setSelectedTech(null)}
            className={`px-3 py-1 rounded-md text-[11px] font-geist font-medium transition-all shrink-0 cursor-pointer ${
              selectedTech === null
                ? "bg-[#C29B72] text-[#141211] font-semibold shadow-xs"
                : "bg-white/80 dark:bg-[#1C1917]/75 text-stone-600 dark:text-stone-400 border border-stone-200/70 dark:border-[#2E2A27] hover:border-[#C29B72]/40 hover:text-stone-900 dark:hover:text-[#F5F2EB]"
            }`}
          >
            <Trans>{t.casesPage.allTechs}</Trans>
          </button>

          {allTechStacks.map((tech) => {
            const isSelected = selectedTech?.toLowerCase() === tech.toLowerCase();
            return (
              <button
                key={tech}
                type="button"
                onClick={() => setSelectedTech(isSelected ? null : tech)}
                className={`px-3 py-1 rounded-md text-[11px] font-mono tracking-wide transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? "bg-[#C29B72] text-[#141211] font-semibold shadow-xs"
                    : "bg-white/80 dark:bg-[#1C1917]/75 text-stone-600 dark:text-stone-400 border border-stone-200/70 dark:border-[#2E2A27] hover:border-[#C29B72]/40 hover:text-stone-900 dark:hover:text-[#F5F2EB]"
                }`}
              >
                {tech}
              </button>
            );
          })}
        </div>

        {/* Right Scroll Arrow */}
        {canScrollTechRight && (
          <button
            type="button"
            onClick={() => handleScrollTech(180)}
            aria-label="Scroll tech right"
            className="p-1 rounded-md bg-white dark:bg-[#1C1917] border border-stone-200 dark:border-[#2E2A27] text-stone-600 dark:text-stone-300 shadow-xs hover:border-[#C29B72]/50 hover:text-[#C29B72] transition-all shrink-0 cursor-pointer z-10"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

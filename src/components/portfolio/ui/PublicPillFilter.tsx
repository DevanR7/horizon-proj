"use client";

import React, { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PillFilterItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface PublicPillFilterProps {
  items: PillFilterItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  allLabel?: string;
  allCount?: number;
  className?: string;
  chipClassName?: string;
  showAllOption?: boolean;
}

/**
 * PublicPillFilter:
 * Minimalist, rounded-full pill filter strip.
 * Eliminates square boxes in favor of smooth, organic pill tags.
 * Includes gradient fade masks on edges and smooth scroll controls.
 */
export function PublicPillFilter({
  items,
  selectedId,
  onSelect,
  allLabel = "All",
  allCount,
  className = "",
  chipClassName = "",
  showAllOption = true,
}: PublicPillFilterProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (el) {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setCanScrollLeft(scrollLeft > 6);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 6);
    }
  };

  useEffect(() => {
    checkScroll();
    const handleResize = () => checkScroll();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [items]);

  const handleScroll = (offset: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
      setTimeout(checkScroll, 200);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY !== 0 && scrollRef.current) {
      scrollRef.current.scrollLeft += e.deltaY;
      checkScroll();
    }
  };

  return (
    <div className={`relative flex items-center w-full ${className}`}>
      {/* Left Scroll Button */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => handleScroll(-200)}
          aria-label="Scroll left"
          className="absolute left-0 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center p-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 shadow-md hover:text-sky-600 dark:hover:text-sky-400 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Track Container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        onWheel={handleWheel}
        className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 scrollbar-none select-none scroll-smooth w-full"
      >
        {showAllOption && (
          <button
            type="button"
            onClick={() => onSelect(null)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-geist transition-all shrink-0 cursor-pointer ${
              selectedId === null
                ? "bg-slate-900 dark:bg-sky-400 text-white dark:text-slate-950 font-semibold shadow-xs"
                : "bg-stone-100/80 dark:bg-stone-900/60 hover:bg-stone-200/80 dark:hover:bg-stone-800/80 text-stone-600 dark:text-stone-300 border border-stone-200/60 dark:border-stone-800/60 font-medium"
            } ${chipClassName}`}
          >
            <span>{allLabel}</span>
            {typeof allCount === "number" && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  selectedId === null
                    ? "bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950"
                    : "bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400"
                }`}
              >
                {allCount}
              </span>
            )}
          </button>
        )}

        {items.map((item) => {
          const isSelected =
            selectedId?.toLowerCase() === item.id.toLowerCase();
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(isSelected ? null : item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-geist transition-all shrink-0 cursor-pointer ${
                isSelected
                  ? "bg-slate-900 dark:bg-sky-400 text-white dark:text-slate-950 font-semibold shadow-xs"
                  : "bg-stone-100/80 dark:bg-stone-900/60 hover:bg-stone-200/80 dark:hover:bg-stone-800/80 text-stone-600 dark:text-stone-300 border border-stone-200/60 dark:border-stone-800/60 font-medium"
              } ${chipClassName}`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isSelected
                      ? "bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950"
                      : "bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right Scroll Button */}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => handleScroll(200)}
          aria-label="Scroll right"
          className="absolute right-0 z-20 min-h-[44px] min-w-[44px] flex items-center justify-center p-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 shadow-md hover:text-sky-600 dark:hover:text-sky-400 transition-all cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export default PublicPillFilter;

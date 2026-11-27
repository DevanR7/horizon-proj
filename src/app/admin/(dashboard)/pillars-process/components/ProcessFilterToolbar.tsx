"use client";

import React from "react";
import { Search, X, LayoutGrid, ListFilter } from "lucide-react";
import { Input, CustomSelect, SelectOption, Tooltip, Badge } from "@/components/ui";
import { AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

interface ProcessFilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  sortOptions: SelectOption[];
  viewMode: "grid" | "table";
  onViewModeChange: (mode: "grid" | "table") => void;
  filteredCount: number;
  totalCount: number;
  onResetSearch: () => void;
  selectedCount?: number;
  isAllSelected?: boolean;
  onSelectAll?: (selected: boolean) => void;
  integrated?: boolean;
}

export function ProcessFilterToolbar({
  search,
  onSearchChange,
  sortBy,
  onSortByChange,
  sortOptions,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
  onResetSearch,
  selectedCount = 0,
  isAllSelected = false,
  onSelectAll,
  integrated = false,
}: ProcessFilterToolbarProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <div
      className={
        integrated
          ? "p-4 bg-white dark:bg-[#18181b] border-b border-zinc-200/90 dark:border-[#27272a] space-y-3"
          : "p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm space-y-3"
      }
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={sDict.searchProcessPlaceholder}
            leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
          />
          {search && (
            <Tooltip content={sDict.clearSearchTooltip} side="top">
              <button
                type="button"
                onClick={onResetSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer p-0.5"
                aria-label={sDict.clearSearchTooltip}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          )}
        </div>

        {/* Sort & View Mode Controls */}
        <div className="flex items-center gap-2.5">
          <div className="w-full sm:w-56">
            <CustomSelect
              value={sortBy}
              onChange={onSortByChange}
              options={sortOptions}
              placeholder={sDict.sortPlaceholder}
            />
          </div>

          {/* View Switcher (Grid vs Table) */}
          <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] shrink-0">
            <Tooltip content={sDict.gridViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                className={`p-1.5 rounded-lg transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-none ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#1f1f23] text-[#800020] dark:text-[#ffb2b6] shadow-sm border border-zinc-200/80 dark:border-white/10"
                    : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-transparent"
                }`}
                aria-label={sDict.gridViewTooltip}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content={sDict.tableViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("table")}
                className={`p-1.5 rounded-lg transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-none ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#1f1f23] text-[#800020] dark:text-[#ffb2b6] shadow-sm border border-zinc-200/80 dark:border-white/10"
                    : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-transparent"
                }`}
                aria-label={sDict.tableViewTooltip}
              >
                <ListFilter className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Results count strip */}
      <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]/60 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 flex-wrap">
            <span>{sDict.showingLabel}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {filteredCount}
            </span>
            <span>{sDict.ofLabel}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {totalCount}
            </span>
            <span>{sDict.processUnit}</span>
          </span>

          {search && (
            <button
              type="button"
              onClick={onResetSearch}
              className="text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium cursor-pointer text-[11px] ml-1"
            >
              {sDict.resetSearch}
            </button>
          )}
        </div>

        {/* Quick Selection Controls in Toolbar */}
        {onSelectAll && filteredCount > 0 && (
          <div className="flex items-center gap-2.5">
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white select-none transition-colors">
              <AdminTableCheckbox
                checked={Boolean(isAllSelected)}
                onChange={onSelectAll}
                ariaLabel={isAllSelected ? sDict.deselectAll : sDict.selectAllOnPage}
              />
              <span>{isAllSelected ? sDict.deselectAll : sDict.selectAllOnPage}</span>
            </label>
            {selectedCount > 0 && (
              <Badge variant="burgundy" size="sm">
                {selectedCount} {language === "en" ? "selected" : "dipilih"}
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

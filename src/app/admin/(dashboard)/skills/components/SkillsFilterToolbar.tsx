"use client";

import React, { useMemo } from "react";
import { Search, X, LayoutGrid, ListFilter, ArrowUpDown } from "lucide-react";
import { Input, CustomSelect, SelectOption, Badge, Tooltip } from "@/components/ui";
import { AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { Translations } from "@/lib/i18n/types";

export function getSkillSortOptions(t: Translations): SelectOption[] {
  return [
    {
      value: "ORDER_ASC",
      label: t.admin.skills.sortOrderAsc,
      icon: <ArrowUpDown className="w-3.5 h-3.5" />,
    },
    {
      value: "NAME_ASC",
      label: t.admin.skills.sortNameAsc,
      icon: <ArrowUpDown className="w-3.5 h-3.5" />,
    },
    {
      value: "NAME_DESC",
      label: t.admin.skills.sortNameDesc,
      icon: <ArrowUpDown className="w-3.5 h-3.5" />,
    },
  ];
}

export const SKILL_SORT_OPTIONS: SelectOption[] = [
  {
    value: "ORDER_ASC",
    label: "Urutan Tampil (Order Asc)",
    icon: <ArrowUpDown className="w-3.5 h-3.5" />,
  },
  {
    value: "NAME_ASC",
    label: "Nama (A - Z)",
    icon: <ArrowUpDown className="w-3.5 h-3.5" />,
  },
  {
    value: "NAME_DESC",
    label: "Nama (Z - A)",
    icon: <ArrowUpDown className="w-3.5 h-3.5" />,
  },
];

interface SkillsFilterToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onSelectCategory: (val: string) => void;
  categoryOptions: SelectOption[];
  sortBy: string;
  onSortByChange: (val: string) => void;
  sortOptions?: SelectOption[];
  viewMode: "grid" | "table";
  onViewModeChange: (mode: "grid" | "table") => void;
  filteredCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  selectedCount?: number;
  isAllSelected?: boolean;
  onSelectAll?: (selected: boolean) => void;
  integrated?: boolean;
}

export function SkillsFilterToolbar({
  search,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  categoryOptions,
  sortBy,
  onSortByChange,
  sortOptions,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
  hasActiveFilters,
  onResetFilters,
  selectedCount = 0,
  isAllSelected = false,
  onSelectAll,
  integrated = false,
}: SkillsFilterToolbarProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.skills;

  const defaultSortOptions = useMemo(() => getSkillSortOptions(t), [t]);
  const activeSortOptions = sortOptions || defaultSortOptions;

  return (
    <div
      className={
        integrated
          ? "p-4 bg-white dark:bg-[#18181b] border-b border-zinc-200/90 dark:border-[#27272a] flex flex-col gap-3"
          : "p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm flex flex-col gap-3"
      }
    >
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Bar with Clear Button */}
        <div className="relative flex-1 max-w-lg">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={sDict.searchPlaceholder}
            leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
          />
          {search && (
            <Tooltip content={sDict.clearSearchTooltip} side="top">
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer p-0.5"
                aria-label={sDict.clearSearchTooltip}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          )}
        </div>

        {/* Filters, Sort & View Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Category Filter */}
          <div className="w-full sm:w-48">
            <CustomSelect
              value={selectedCategory}
              onChange={onSelectCategory}
              options={categoryOptions}
              placeholder={sDict.categoryPlaceholder}
            />
          </div>

          {/* Sort Options */}
          <div className="w-full sm:w-56">
            <CustomSelect
              value={sortBy}
              onChange={onSortByChange}
              options={activeSortOptions}
              placeholder={sDict.sortPlaceholder}
            />
          </div>

          {/* View Mode Switcher (Grid vs Table) */}
          <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] shrink-0">
            <Tooltip content={sDict.gridViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-none ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#1f1f23] text-[#800020] dark:text-[#ffb2b6] shadow-sm border-zinc-200/80 dark:border-white/10"
                    : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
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
                className={`p-1.5 rounded-lg border transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-none ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#1f1f23] text-[#800020] dark:text-[#ffb2b6] shadow-sm border-zinc-200/80 dark:border-white/10"
                    : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={sDict.tableViewTooltip}
              >
                <ListFilter className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Active Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-[#27272a]/60 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5 flex-wrap">
            <span>{sDict.showingSkills}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {filteredCount}
            </span>
            <span>{sDict.ofSkills}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {totalCount}
            </span>
            <span>{sDict.techUnit}</span>
          </span>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5 ml-1">
              {search && (
                <Badge variant="burgundy" size="sm">
                  {sDict.badgeSearch} &ldquo;{search}&rdquo;
                </Badge>
              )}
              {selectedCategory !== "ALL" && (
                <Badge variant="amber" size="sm">
                  {sDict.badgeCategory} {selectedCategory}
                </Badge>
              )}
            </div>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[11px] text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer font-medium"
            >
              {sDict.resetFilters}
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

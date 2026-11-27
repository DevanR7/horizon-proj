"use client";

import React from "react";
import { motion } from "motion/react";
import {
  Search,
  X,
  LayoutGrid,
  ListFilter,
  Layers,
  Star,
  FolderKanban,
  Globe,
  GitBranch,
  ArrowUpDown,
} from "lucide-react";
import { Input, CustomSelect, SelectOption, Badge, Tooltip } from "@/components/ui";
import { AdminTableCheckbox } from "@/components/admin";
import { useLanguage, Trans } from "@/context/LanguageContext";
import type { TranslationSchema } from "@/lib/i18n/types";

export const PROJECT_STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: "ALL", label: "Semua Status", icon: <Layers className="w-3.5 h-3.5" /> },
  { value: "FEATURED", label: "Hanya Unggulan", icon: <Star className="w-3.5 h-3.5 text-amber-500" /> },
  { value: "REGULAR", label: "Proyek Reguler", icon: <FolderKanban className="w-3.5 h-3.5" /> },
  { value: "DEMO", label: "Dengan Live Demo", icon: <Globe className="w-3.5 h-3.5 text-emerald-500" /> },
  { value: "REPO", label: "Dengan Repositori", icon: <GitBranch className="w-3.5 h-3.5 text-sky-500" /> },
];

export const PROJECT_SORT_OPTIONS: SelectOption[] = [
  { value: "ORDER_ASC", label: "Urutan Kustom (Drag & Drop)", icon: <ArrowUpDown className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" /> },
  { value: "FEATURED_FIRST", label: "Unggulan Pertama", icon: <Star className="w-3.5 h-3.5 text-amber-500" /> },
  { value: "LATEST", label: "Terbaru Ditambahkan", icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
  { value: "OLDEST", label: "Terlama Ditambahkan", icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
  { value: "TITLE_ASC", label: "Nama (A - Z)", icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
  { value: "TITLE_DESC", label: "Nama (Z - A)", icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
];

export function getProjectStatusFilterOptions(t: TranslationSchema): SelectOption[] {
  return [
    { value: "ALL", label: t.admin.projects.allStatuses, icon: <Layers className="w-3.5 h-3.5" /> },
    { value: "FEATURED", label: t.admin.projects.onlyFeatured, icon: <Star className="w-3.5 h-3.5 text-amber-500" /> },
    { value: "REGULAR", label: t.admin.projects.regularProjects, icon: <FolderKanban className="w-3.5 h-3.5" /> },
    { value: "DEMO", label: t.admin.projects.withLiveDemo, icon: <Globe className="w-3.5 h-3.5 text-emerald-500" /> },
    { value: "REPO", label: t.admin.projects.withRepository, icon: <GitBranch className="w-3.5 h-3.5 text-sky-500" /> },
  ];
}

export function getProjectSortOptions(t: TranslationSchema): SelectOption[] {
  return [
    { value: "ORDER_ASC", label: t.admin.projects.sortCustomOrder, icon: <ArrowUpDown className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" /> },
    { value: "FEATURED_FIRST", label: t.admin.projects.sortFeaturedFirst, icon: <Star className="w-3.5 h-3.5 text-amber-500" /> },
    { value: "LATEST", label: t.admin.projects.sortLatest, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "OLDEST", label: t.admin.projects.sortOldest, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "TITLE_ASC", label: t.admin.projects.sortTitleAsc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "TITLE_DESC", label: t.admin.projects.sortTitleDesc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
  ];
}

interface ProjectFilterToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  filterCategory: string;
  onFilterCategoryChange: (val: string) => void;
  categoryOptions: SelectOption[];
  filterStatus: string;
  onFilterStatusChange: (val: string) => void;
  statusFilterOptions?: SelectOption[];
  sortBy: string;
  onSortByChange: (val: string) => void;
  sortOptions?: SelectOption[];
  viewMode: "grid" | "table";
  onViewModeChange: (mode: "grid" | "table") => void;
  filteredCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  integrated?: boolean;
  selectedCount?: number;
  onSelectAll?: (selected: boolean) => void;
  isAllSelected?: boolean;
}

export function ProjectFilterToolbar({
  search,
  onSearchChange,
  filterCategory,
  onFilterCategoryChange,
  categoryOptions,
  filterStatus,
  onFilterStatusChange,
  statusFilterOptions,
  sortBy,
  onSortByChange,
  sortOptions,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
  hasActiveFilters,
  onResetFilters,
  integrated = false,
  selectedCount = 0,
  onSelectAll,
  isAllSelected = false,
}: ProjectFilterToolbarProps) {
  const { t, language } = useLanguage();
  const effectiveStatusOptions = statusFilterOptions || getProjectStatusFilterOptions(t);
  const effectiveSortOptions = sortOptions || getProjectSortOptions(t);

  return (
    <div
      className={
        integrated
          ? "p-4 bg-white dark:bg-[#18181b] border-b border-zinc-200/90 dark:border-[#27272a] flex flex-col gap-3"
          : "p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm flex flex-col gap-3"
      }
    >
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Bar with clear button */}
        <div className="relative flex-1 max-w-lg">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.admin.projects.searchPlaceholder}
            leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
          />
          {search && (
            <Tooltip content={t.admin.projects.clearSearch} side="top">
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer p-0.5"
                aria-label={t.admin.projects.clearSearch}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          )}
        </div>

        {/* Filters & Sort Controls */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Category Filter */}
          <div className="w-full sm:w-44">
            <CustomSelect
              value={filterCategory}
              onChange={onFilterCategoryChange}
              options={categoryOptions}
              placeholder={language === "id" ? "Kategori..." : "Category..."}
            />
          </div>

          {/* Status Filter */}
          <div className="w-full sm:w-44">
            <CustomSelect
              value={filterStatus}
              onChange={onFilterStatusChange}
              options={effectiveStatusOptions}
              placeholder={language === "id" ? "Status..." : "Status..."}
            />
          </div>

          {/* Sort Options */}
          <div className="w-full sm:w-48">
            <CustomSelect
              value={sortBy}
              onChange={onSortByChange}
              options={effectiveSortOptions}
              placeholder={language === "id" ? "Urutkan..." : "Sort by..."}
            />
          </div>

          {/* View Mode Switcher (Grid vs Table) */}
          <div className="relative flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] shrink-0">
            <Tooltip content={t.admin.projects.gridViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                className={`relative z-10 p-1.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                  viewMode === "grid"
                    ? "text-[#800020] dark:text-[#ffb2b6]"
                    : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={t.admin.projects.gridViewTooltip}
              >
                {viewMode === "grid" && (
                  <motion.div
                    layoutId="projects-viewmode-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.6 }}
                    className="absolute inset-0 rounded-lg bg-white dark:bg-[#1e1e24] shadow-sm border border-zinc-200/90 dark:border-white/[0.12] -z-10"
                  />
                )}
                <LayoutGrid className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content={t.admin.projects.tableViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("table")}
                className={`relative z-10 p-1.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                  viewMode === "table"
                    ? "text-[#800020] dark:text-[#ffb2b6]"
                    : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={t.admin.projects.tableViewTooltip}
              >
                {viewMode === "table" && (
                  <motion.div
                    layoutId="projects-viewmode-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.6 }}
                    className="absolute inset-0 rounded-lg bg-white dark:bg-[#1e1e24] shadow-sm border border-zinc-200/90 dark:border-white/[0.12] -z-10"
                  />
                )}
                <ListFilter className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Active Filters Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-[#27272a]/60 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5 flex-wrap">
            <span><Trans>{t.admin.projects.showingProjects}</Trans></span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {filteredCount}
            </span>
            <span>{language === "id" ? "dari" : "of"}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {totalCount}
            </span>
            <span>{language === "id" ? "proyek" : "projects"}</span>
          </span>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5 ml-1">
              {search && (
                <Badge variant="zinc" size="sm">
                  {language === "id" ? "Pencarian" : "Search"}: &ldquo;{search}&rdquo;
                </Badge>
              )}
              {filterCategory !== "ALL" && (
                <Badge variant="amber" size="sm">
                  {language === "id" ? "Kategori" : "Category"}: {filterCategory}
                </Badge>
              )}
              {filterStatus !== "ALL" && (
                <Badge variant="zinc" size="sm">
                  Status: {effectiveStatusOptions.find((o) => o.value === filterStatus)?.label}
                </Badge>
              )}
              <button
                type="button"
                onClick={onResetFilters}
                className="text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium text-[11px] ml-1 cursor-pointer"
              >
                <Trans>{t.admin.projects.resetFilters}</Trans>
              </button>
            </div>
          )}
        </div>

        {/* Quick Selection Controls in Toolbar */}
        {onSelectAll && filteredCount > 0 && (
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white select-none transition-colors">
              <AdminTableCheckbox
                checked={Boolean(isAllSelected)}
                onChange={onSelectAll}
                ariaLabel={isAllSelected ? t.admin.projects.deselectAll : t.admin.projects.selectAllOnPage}
              />
              <span>{isAllSelected ? t.admin.projects.deselectAll : t.admin.projects.selectAllOnPage}</span>
            </label>
            {selectedCount > 0 && (
              <Badge variant="zinc" size="sm">
                {selectedCount} {language === "id" ? "dipilih" : "selected"}
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

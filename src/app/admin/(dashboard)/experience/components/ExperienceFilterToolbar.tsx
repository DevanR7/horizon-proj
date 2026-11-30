"use client";

import React from "react";
import {
  Search,
  X,
  Layers,
  ArrowUpDown,
  GitCommitVertical,
  ListFilter,
  BriefcaseBusiness,
  GraduationCap,
  Users,
} from "lucide-react";
import { Input, CustomSelect, SelectOption, Tooltip, Badge } from "@/components/ui";
import { TabSwitcher, AdminTableCheckbox } from "@/components/admin";
import { ExperienceItem } from "../ExperienceClient";
import { useLanguage } from "@/context/LanguageContext";
import { Translations } from "@/lib/i18n/types";

export type ExperienceTypeFilter = "ALL" | "WORK" | "EDUCATION" | "ORGANIZATION";

export function getExperienceStatusOptions(t: Translations): SelectOption[] {
  return [
    { value: "ALL", label: t.admin.experience.statusAll, icon: <Layers className="w-3.5 h-3.5" /> },
    {
      value: "CURRENT",
      label: t.admin.experience.statusCurrent,
      icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
    },
    {
      value: "PAST",
      label: t.admin.experience.statusPast,
      icon: <span className="w-2 h-2 rounded-full bg-zinc-400" />,
    },
  ];
}

export function getExperienceSortOptions(t: Translations): SelectOption[] {
  return [
    {
      value: "ORDER_ASC",
      label: t.admin.experience.sortCustomOrder,
      icon: <ArrowUpDown className="w-3.5 h-3.5" />,
    },
    {
      value: "DATE_DESC",
      label: t.admin.experience.sortDateDesc,
      icon: <ArrowUpDown className="w-3.5 h-3.5" />,
    },
    {
      value: "DATE_ASC",
      label: t.admin.experience.sortDateAsc,
      icon: <ArrowUpDown className="w-3.5 h-3.5" />,
    },
    {
      value: "POSITION_ASC",
      label: t.admin.experience.sortPositionAsc,
      icon: <ArrowUpDown className="w-3.5 h-3.5" />,
    },
    {
      value: "INSTITUTION_ASC",
      label: t.admin.experience.sortInstitutionAsc,
      icon: <ArrowUpDown className="w-3.5 h-3.5" />,
    },
  ];
}

export const EXPERIENCE_STATUS_OPTIONS: SelectOption[] = [
  { value: "ALL", label: "Semua Status", icon: <Layers className="w-3.5 h-3.5" /> },
  {
    value: "CURRENT",
    label: "Aktif Saat Ini",
    icon: <span className="w-2 h-2 rounded-full bg-emerald-500" />,
  },
  {
    value: "PAST",
    label: "Riwayat Selesai",
    icon: <span className="w-2 h-2 rounded-full bg-zinc-400" />,
  },
];

export const EXPERIENCE_SORT_OPTIONS: SelectOption[] = [
  {
    value: "ORDER_ASC",
    label: "Urutan Kustom (Drag & Drop)",
    icon: <ArrowUpDown className="w-3.5 h-3.5" />,
  },
  {
    value: "DATE_DESC",
    label: "Terbaru (Tanggal Mulai)",
    icon: <ArrowUpDown className="w-3.5 h-3.5" />,
  },
  {
    value: "DATE_ASC",
    label: "Terlama (Tanggal Mulai)",
    icon: <ArrowUpDown className="w-3.5 h-3.5" />,
  },
  {
    value: "POSITION_ASC",
    label: "Posisi (A - Z)",
    icon: <ArrowUpDown className="w-3.5 h-3.5" />,
  },
  {
    value: "INSTITUTION_ASC",
    label: "Institusi (A - Z)",
    icon: <ArrowUpDown className="w-3.5 h-3.5" />,
  },
];

interface ExperienceFilterToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  filterStatus: string;
  onFilterStatusChange: (val: string) => void;
  statusFilterOptions?: SelectOption[];
  sortBy: string;
  onSortByChange: (val: string) => void;
  sortOptions?: SelectOption[];
  viewMode: "timeline" | "table";
  onViewModeChange: (mode: "timeline" | "table") => void;
  activeTypeTab: ExperienceTypeFilter;
  onActiveTypeTabChange: (tab: ExperienceTypeFilter) => void;
  experiences: ExperienceItem[];
  filteredCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  integrated?: boolean;
  selectedCount?: number;
  onSelectAll?: (selected: boolean) => void;
  isAllSelected?: boolean;
}

export function ExperienceFilterToolbar({
  search,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  statusFilterOptions,
  sortBy,
  onSortByChange,
  sortOptions,
  viewMode,
  onViewModeChange,
  activeTypeTab,
  onActiveTypeTabChange,
  experiences,
  filteredCount,
  hasActiveFilters,
  onResetFilters,
  integrated = false,
  selectedCount = 0,
  onSelectAll,
  isAllSelected = false,
}: ExperienceFilterToolbarProps) {
  const { t, language } = useLanguage();
  const defaultStatusOptions = React.useMemo(() => getExperienceStatusOptions(t), [t]);
  const defaultSortOptions = React.useMemo(() => getExperienceSortOptions(t), [t]);
  const effectiveStatusOptions = statusFilterOptions || defaultStatusOptions;
  const effectiveSortOptions = sortOptions || defaultSortOptions;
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
            placeholder={t.admin.experience.searchPlaceholder}
            leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
          />
          {search && (
            <Tooltip content={t.admin.experience.clearSearchTooltip} side="top">
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer p-0.5"
                aria-label={t.admin.experience.clearSearchTooltip}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          )}
        </div>

        {/* Filters, Sort & View Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Status Filter */}
          <div className="w-full sm:w-44">
            <CustomSelect
              value={filterStatus}
              onChange={onFilterStatusChange}
              options={effectiveStatusOptions}
              placeholder={t.admin.experience.statusPlaceholder}
            />
          </div>

          {/* Sort Options */}
          <div className="w-full sm:w-52">
            <CustomSelect
              value={sortBy}
              onChange={onSortByChange}
              options={effectiveSortOptions}
              placeholder={t.admin.experience.sortPlaceholder}
            />
          </div>

          {/* View Mode Switcher (Timeline vs Table) */}
          <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] shrink-0">
            <Tooltip content={t.admin.experience.timelineViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("timeline")}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                  viewMode === "timeline"
                    ? "bg-white dark:bg-[#1f1f23] text-[#800020] dark:text-[#ffb2b6] shadow-sm border-zinc-200/80 dark:border-white/10"
                    : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={t.admin.experience.timelineViewTooltip}
              >
                <GitCommitVertical className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content={t.admin.experience.tableViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("table")}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#1f1f23] text-[#800020] dark:text-[#ffb2b6] shadow-sm border-zinc-200/80 dark:border-white/10"
                    : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={t.admin.experience.tableViewTooltip}
              >
                <ListFilter className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Tab Switcher for Quick Category Filter */}
      <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 max-w-full min-w-0">
        <TabSwitcher<ExperienceTypeFilter>
          activeTab={activeTypeTab}
          onChange={onActiveTypeTabChange}
          size="sm"
          tabs={[
            {
              id: "ALL",
              label: t.admin.experience.tabAll,
              badge: experiences.length,
            },
            {
              id: "WORK",
              label: t.admin.experience.tabWork,
              icon: <BriefcaseBusiness className="w-3.5 h-3.5 text-rose-500" />,
              badge: experiences.filter((i) => i.type === "WORK").length,
            },
            {
              id: "EDUCATION",
              label: t.admin.experience.tabEducation,
              icon: <GraduationCap className="w-3.5 h-3.5 text-sky-500" />,
              badge: experiences.filter((i) => i.type === "EDUCATION").length,
            },
            {
              id: "ORGANIZATION",
              label: t.admin.experience.tabOrganization,
              icon: <Users className="w-3.5 h-3.5 text-amber-500" />,
              badge: experiences.filter((i) => i.type === "ORGANIZATION").length,
            },
          ]}
        />

        {/* Active Filter Strip & Quick Selection */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 self-stretch sm:self-center text-xs">
          <div className="flex items-center gap-2">
            <span className="text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5 flex-wrap">
              <span>{language === "en" ? "Showing" : "Menampilkan"}</span>
              <span className="font-semibold text-zinc-900 dark:text-white">
                {filteredCount}
              </span>
              <span>{language === "en" ? "of" : "dari"}</span>
              <span className="font-semibold text-zinc-900 dark:text-white">
                {experiences.length}
              </span>
              <span>{language === "en" ? "records" : "riwayat"}</span>
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-[11px] text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer font-medium ml-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020]"
              >
                {t.admin.experience.resetFilters}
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
                  ariaLabel={isAllSelected ? t.admin.experience.deselectAll : t.admin.experience.selectAllOnPage}
                />
                <span>{isAllSelected ? t.admin.experience.deselectAll : t.admin.experience.selectAllOnPage}</span>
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
    </div>
  );
}

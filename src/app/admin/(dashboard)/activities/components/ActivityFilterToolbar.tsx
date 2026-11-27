"use client";

import React, { useMemo } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  Clock,
  Table as TableIcon,
  X,
  RotateCcw,
  Users2,
  Calendar,
  FileText,
  BookOpen,
  HeartHandshake,
  Trophy,
  Layers,
} from "lucide-react";
import { Input, CustomSelect, SelectOption, Tooltip, Badge } from "@/components/ui";
import { TabSwitcher, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { Translations } from "@/lib/i18n/types";
import { ActivityItem, ActivityTypeFilter } from "../types";

export const ACTIVITY_STATUS_OPTIONS: SelectOption[] = [
  { value: "ALL", label: "Semua Status" },
  { value: "CURRENT", label: "Masih Aktif Berlangsung" },
  { value: "COMPLETED", label: "Selesai (Riwayat)" },
  { value: "HAS_ATTACHMENT", label: "Ada Berkas / Dokumen Bukti" },
  { value: "FEATURED", label: "Hanya Unggulan" },
];

export function getActivityStatusOptions(t: Translations): SelectOption[] {
  return [
    { value: "ALL", label: t.admin.activities.statusAll },
    { value: "CURRENT", label: t.admin.activities.statusCurrent },
    { value: "COMPLETED", label: t.admin.activities.statusCompleted },
    { value: "HAS_ATTACHMENT", label: t.admin.activities.statusHasAttachment },
    { value: "FEATURED", label: t.admin.activities.statusFeatured },
  ];
}

export const ACTIVITY_SORT_OPTIONS: SelectOption[] = [
  { value: "ORDER_ASC", label: "Urutan Kustom (Drag & Drop)" },
  { value: "DATE_DESC", label: "Terbaru (Tanggal Mulai)" },
  { value: "DATE_ASC", label: "Terlama (Tanggal Mulai)" },
  { value: "TITLE_ASC", label: "Nama Kegiatan (A - Z)" },
  { value: "ORG_ASC", label: "Organisasi / Kampus (A - Z)" },
];

export function getActivitySortOptions(t: Translations): SelectOption[] {
  return [
    { value: "ORDER_ASC", label: t.admin.activities.sortCustomOrder },
    { value: "DATE_DESC", label: t.admin.activities.sortDateDesc },
    { value: "DATE_ASC", label: t.admin.activities.sortDateAsc },
    { value: "TITLE_ASC", label: t.admin.activities.sortTitleAsc },
    { value: "ORG_ASC", label: t.admin.activities.sortOrgAsc },
  ];
}

interface ActivityFilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (type: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  sortBy: string;
  onSortByChange: (sort: string) => void;
  viewMode: "timeline" | "table";
  onViewModeChange: (mode: "timeline" | "table") => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
  selectedCount?: number;
  isAllSelected?: boolean;
  onSelectAll?: (selected: boolean) => void;
  activities?: ActivityItem[];
  integrated?: boolean;
}

export function ActivityFilterToolbar({
  search,
  onSearchChange,
  selectedType,
  onTypeChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
  hasActiveFilters,
  onResetFilters,
  filteredCount,
  totalCount,
  selectedCount = 0,
  isAllSelected = false,
  onSelectAll,
  activities = [],
  integrated = false,
}: ActivityFilterToolbarProps) {
  const { t, language } = useLanguage();

  const statusOptions = useMemo(() => getActivityStatusOptions(t), [t]);
  const sortOptions = useMemo(() => getActivitySortOptions(t), [t]);

  return (
    <div
      className={
        integrated
          ? "flex flex-col gap-3.5 p-4 bg-white dark:bg-[#18181b] border-b border-zinc-200 dark:border-[#27272a]"
          : "flex flex-col gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs"
      }
    >
      {/* Top Row: Search, Status, Sort & View Mode */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 justify-between">
        {/* Search Input using System Component */}
        <div className="relative flex-1 max-w-lg min-w-0">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.admin.activities.searchPlaceholder}
            leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
          />
          {search && (
            <Tooltip content={t.admin.activities.clearSearchTooltip} side="top">
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer p-0.5"
                aria-label={t.admin.activities.clearSearchTooltip}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          )}
        </div>

        {/* Filters & View Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Status Select */}
          <div className="w-full sm:w-48">
            <CustomSelect
              value={statusFilter}
              onChange={onStatusFilterChange}
              options={statusOptions}
              placeholder={t.admin.activities.statusPlaceholder}
            />
          </div>

          {/* Sort Select */}
          <div className="w-full sm:w-52">
            <CustomSelect
              value={sortBy}
              onChange={onSortByChange}
              options={sortOptions}
              placeholder={t.admin.activities.sortPlaceholder}
            />
          </div>

          {/* View Mode Switcher (Timeline vs Table) */}
          <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-[#121214] border border-zinc-200 dark:border-[#2b2b2f] shrink-0">
            <Tooltip content={t.admin.activities.timelineViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("timeline")}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-none ${
                  viewMode === "timeline"
                    ? "bg-white dark:bg-[#222226] text-[#800020] dark:text-[#ffb2b6] shadow-xs border-zinc-200/80 dark:border-white/10"
                    : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={t.admin.activities.timelineViewTooltip}
              >
                <Clock className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content={t.admin.activities.tableViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("table")}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-none ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#222226] text-[#800020] dark:text-[#ffb2b6] shadow-xs border-zinc-200/80 dark:border-white/10"
                    : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={t.admin.activities.tableViewTooltip}
              >
                <TableIcon className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Classification Tabs: Separate Organisasi, Kepanitiaan, Akademik, etc. */}
      <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]/60 overflow-x-auto min-w-0">
        <TabSwitcher<ActivityTypeFilter>
          activeTab={selectedType as ActivityTypeFilter}
          onChange={(tab) => onTypeChange(tab)}
          size="sm"
          tabs={[
            {
              id: "ALL",
              label: t.admin.activities.tabAll,
              badge: totalCount,
            },
            {
              id: "ORGANIZATION",
              label: t.admin.activities.tabOrg,
              icon: <Users2 className="w-3.5 h-3.5 text-amber-500" />,
              badge: activities.filter((i) => i.type === "ORGANIZATION").length,
            },
            {
              id: "CAMPUS_EVENT",
              label: t.admin.activities.tabEvent,
              icon: <Calendar className="w-3.5 h-3.5 text-sky-500" />,
              badge: activities.filter((i) => i.type === "CAMPUS_EVENT").length,
            },
            {
              id: "ACADEMIC",
              label: t.admin.activities.tabAcademic,
              icon: <BookOpen className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />,
              badge: activities.filter((i) => i.type === "ACADEMIC").length,
            },
            {
              id: "VOLUNTEER",
              label: t.admin.activities.tabVolunteer,
              icon: <HeartHandshake className="w-3.5 h-3.5 text-emerald-500" />,
              badge: activities.filter((i) => i.type === "VOLUNTEER").length,
            },
            {
              id: "COMPETITION",
              label: t.admin.activities.tabCompetition,
              icon: <Trophy className="w-3.5 h-3.5 text-rose-500" />,
              badge: activities.filter((i) => i.type === "COMPETITION").length,
            },
            {
              id: "OTHER",
              label: t.admin.activities.tabOther,
              icon: <Layers className="w-3.5 h-3.5 text-zinc-500" />,
              badge: activities.filter((i) => i.type === "OTHER").length,
            },
          ]}
        />
      </div>

      {/* Info bar & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-[#222225]">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1.5 flex-wrap">
            <span>{t.admin.activities.showingActivities.split("{count}")[0].trim()}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {filteredCount}
            </span>
            <span>{t.admin.activities.showingActivities.split("{count}")[1]?.split("{total}")[0].trim()}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {totalCount}
            </span>
            <span>{t.admin.activities.showingActivities.split("{total}")[1]?.trim()}</span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="flex items-center gap-1.5 text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium cursor-pointer ml-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.admin.activities.resetFilters}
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
                ariaLabel={isAllSelected ? t.admin.activities.deselectAll : t.admin.activities.selectAllOnPage}
              />
              <span>{isAllSelected ? t.admin.activities.deselectAll : t.admin.activities.selectAllOnPage}</span>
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


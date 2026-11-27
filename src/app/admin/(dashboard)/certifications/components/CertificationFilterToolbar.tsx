"use client";

import React, { useMemo } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  Table as TableIcon,
  X,
  RotateCcw,
  Star,
  ShieldCheck,
  CheckCircle2,
  FileText,
  BookOpen,
  Terminal,
  GraduationCap,
  Award,
} from "lucide-react";
import { CustomSelect, SelectOption } from "@/components/ui/Select";
import { Badge, Tooltip } from "@/components/ui";
import { AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { Translations } from "@/lib/i18n/types";
import {
  CertificationCategoryFilter,
  CertificationStatusFilter,
  CertificationSortOption,
} from "../types";

export const getCertStatusOptions = (t: Translations): SelectOption[] => [
  { value: "ALL", label: t.admin.certifications.statusAll },
  { value: "VERIFIED", label: t.admin.certifications.statusVerified },
  { value: "LIFETIME", label: t.admin.certifications.statusLifetime },
  { value: "HAS_FILE", label: t.admin.certifications.statusHasFile },
  { value: "FEATURED", label: t.admin.certifications.statusFeatured },
];

export const getCertSortOptions = (t: Translations): SelectOption[] => [
  { value: "ORDER_ASC", label: t.admin.certifications.sortCustomOrder },
  { value: "DATE_DESC", label: t.admin.certifications.sortDateDesc },
  { value: "DATE_ASC", label: t.admin.certifications.sortDateAsc },
  { value: "NAME_ASC", label: t.admin.certifications.sortNameAsc },
  { value: "ISSUER_ASC", label: t.admin.certifications.sortIssuerAsc },
];

export const CERT_STATUS_OPTIONS: SelectOption[] = [
  { value: "ALL", label: "Semua Status" },
  { value: "VERIFIED", label: "Terverifikasi (Ada ID / Link)" },
  { value: "LIFETIME", label: "Berlaku Selamanya" },
  { value: "HAS_FILE", label: "Ada Berkas Dokumen" },
  { value: "FEATURED", label: "Hanya Unggulan" },
];

export const CERT_SORT_OPTIONS: SelectOption[] = [
  { value: "ORDER_ASC", label: "Urutan Kustom (Drag & Drop)" },
  { value: "DATE_DESC", label: "Terbaru (Tanggal Terbit)" },
  { value: "DATE_ASC", label: "Terlama (Tanggal Terbit)" },
  { value: "NAME_ASC", label: "Nama Sertifikat (A - Z)" },
  { value: "ISSUER_ASC", label: "Lembaga Penerbit (A - Z)" },
];

interface CertificationFilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  typeFilter: string;
  onTypeFilterChange: (type: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  categories: string[];
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  sortBy: string;
  onSortByChange: (sort: string) => void;
  viewMode: "grid" | "table";
  onViewModeChange: (mode: "grid" | "table") => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
  selectedCount?: number;
  isAllSelected?: boolean;
  onSelectAll?: (selected: boolean) => void;
  integrated?: boolean;
}

export function CertificationFilterToolbar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  selectedCategory,
  onCategoryChange,
  categories,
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
  integrated = false,
}: CertificationFilterToolbarProps) {
  const { t, language } = useLanguage();
  const cT = t.admin.certifications;

  const statusOptions = useMemo(() => getCertStatusOptions(t), [t]);
  const sortOptions = useMemo(() => getCertSortOptions(t), [t]);

  const categoryOptions: SelectOption[] = useMemo(
    () => [
      { value: "ALL", label: cT.allCategories },
      ...categories.map((c) => ({ value: c, label: c })),
    ],
    [categories, cT.allCategories]
  );

  return (
    <div
      className={
        integrated
          ? "flex flex-col gap-3 p-4 bg-white dark:bg-[#18181b] border-b border-zinc-200 dark:border-[#27272a]"
          : "flex flex-col gap-3 p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs"
      }
    >
      {/* Credential & Learning Type Filter Tabs (Sertifikasi, Kursus, Bootcamp, Workshop) */}
      <div className="flex flex-wrap items-center gap-1.5 pb-2.5 border-b border-zinc-100 dark:border-[#222225]">
        {[
          { id: "ALL", label: cT.filterTypeAll, icon: Filter, color: "text-zinc-500" },
          { id: "CERTIFICATION", label: cT.filterTypeCert, icon: Award, color: "text-[#800020] dark:text-[#ffb2b6]" },
          { id: "COURSE", label: cT.filterTypeCourse, icon: BookOpen, color: "text-sky-600 dark:text-sky-400" },
          { id: "BOOTCAMP", label: cT.filterTypeBootcamp, icon: Terminal, color: "text-emerald-600 dark:text-emerald-400" },
          { id: "WORKSHOP", label: cT.filterTypeWorkshop, icon: GraduationCap, color: "text-amber-600 dark:text-amber-400" },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = typeFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTypeFilterChange(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                isActive
                  ? "bg-[#800020] dark:bg-[#6b081e] text-white shadow-xs font-semibold"
                  : "bg-zinc-100/80 dark:bg-[#1a1a1e] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-[#25252a]"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : item.color}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 justify-between">
        {/* Search input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={cT.searchPlaceholder}
            className="w-full pl-10 pr-9 py-2 rounded-xl text-xs bg-zinc-50 dark:bg-[#111113] border border-zinc-200 dark:border-[#2b2b2f] text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-hidden focus:border-[#800020] dark:focus:border-[#ffb2b6] transition-all"
          />
          {search && (
            <Tooltip content={cT.clearSearchTooltip} side="top">
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5"
                aria-label={cT.clearSearchTooltip}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          )}
        </div>

        {/* Filter dropdowns & View switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category Select */}
          {categories.length > 0 && (
            <div className="w-[170px]">
              <CustomSelect
                value={selectedCategory}
                onChange={onCategoryChange}
                options={categoryOptions}
                placeholder={cT.selectCategoryPlaceholder}
              />
            </div>
          )}

          {/* Status Select */}
          <div className="w-[180px]">
            <CustomSelect
              value={statusFilter}
              onChange={onStatusFilterChange}
              options={statusOptions}
              placeholder={cT.statusPlaceholder}
            />
          </div>

          {/* Sort Select */}
          <div className="w-[190px]">
            <CustomSelect
              value={sortBy}
              onChange={onSortByChange}
              options={sortOptions}
              placeholder={cT.sortPlaceholder}
            />
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-zinc-100 dark:bg-[#121214] p-1 rounded-xl border border-zinc-200 dark:border-[#2b2b2f]">
            <Tooltip content={cT.gridViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                className={`p-1.5 rounded-lg border transition-colors ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#222226] text-[#800020] dark:text-[#ffb2b6] shadow-xs border-zinc-200/80 dark:border-white/10"
                    : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={cT.gridViewTooltip}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content={cT.tableViewTooltip} side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("table")}
                className={`p-1.5 rounded-lg border transition-colors ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#222226] text-[#800020] dark:text-[#ffb2b6] shadow-xs border-zinc-200/80 dark:border-white/10"
                    : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                }`}
                aria-label={cT.tableViewTooltip}
              >
                <TableIcon className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Quick Filter Pills Strip */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-zinc-100 dark:border-[#222225]">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mr-1 flex items-center gap-1">
          <Filter className="w-3 h-3" /> {cT.quickFiltersLabel}
        </span>
        <button
          type="button"
          onClick={() => onStatusFilterChange("ALL")}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
            statusFilter === "ALL"
              ? "bg-[#800020] text-white shadow-xs font-semibold"
              : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          }`}
        >
          {cT.filterPillAll} ({totalCount})
        </button>
        <button
          type="button"
          onClick={() =>
            onStatusFilterChange(statusFilter === "FEATURED" ? "ALL" : "FEATURED")
          }
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all flex items-center gap-1 ${
            statusFilter === "FEATURED"
              ? "bg-amber-500 text-white shadow-xs font-semibold"
              : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          }`}
        >
          <Star className={`w-3 h-3 ${statusFilter === "FEATURED" ? "fill-white text-white" : "text-amber-500"}`} /> {cT.filterPillFeatured}
        </button>
        <button
          type="button"
          onClick={() =>
            onStatusFilterChange(statusFilter === "VERIFIED" ? "ALL" : "VERIFIED")
          }
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all flex items-center gap-1 ${
            statusFilter === "VERIFIED"
              ? "bg-emerald-600 text-white shadow-xs font-semibold"
              : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          }`}
        >
          <ShieldCheck className="w-3 h-3 text-emerald-400" /> {cT.filterPillVerified}
        </button>
        <button
          type="button"
          onClick={() =>
            onStatusFilterChange(statusFilter === "LIFETIME" ? "ALL" : "LIFETIME")
          }
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all flex items-center gap-1 ${
            statusFilter === "LIFETIME"
              ? "bg-sky-600 text-white shadow-xs font-semibold"
              : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          }`}
        >
          <CheckCircle2 className="w-3 h-3 text-sky-400" /> {cT.filterPillLifetime}
        </button>
        <button
          type="button"
          onClick={() =>
            onStatusFilterChange(statusFilter === "HAS_FILE" ? "ALL" : "HAS_FILE")
          }
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all flex items-center gap-1 ${
            statusFilter === "HAS_FILE"
              ? "bg-[#800020] text-white shadow-xs font-semibold"
              : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          }`}
        >
          <FileText className="w-3 h-3 text-zinc-500" /> {cT.filterPillHasFile}
        </button>
      </div>

      {/* Info bar, Quick Selection & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400 pt-1 border-t border-zinc-100 dark:border-[#222225]">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1.5 flex-wrap">
            <span>{cT.showingCerts}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {filteredCount}
            </span>
            <span>{language === "en" ? "of" : "dari total"}</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {totalCount}
            </span>
            <span>{language === "en" ? "certifications" : "sertifikasi"}</span>
          </div>

          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="flex items-center gap-1.5 text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium cursor-pointer ml-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {cT.resetFilters}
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
                ariaLabel={isAllSelected ? cT.deselectAll : cT.selectAllOnPage}
              />
              <span>{isAllSelected ? cT.deselectAll : cT.selectAllOnPage}</span>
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

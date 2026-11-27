"use client";

import React from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  List,
  RotateCcw,
  Eye,
  EyeOff,
  Building2,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/Input";
import { CustomSelect, SelectOption } from "@/components/ui/Select";
import { Tooltip } from "@/components/ui/Tooltip";
import { PartnerTypeFilter, PartnerStatusFilter, PartnerSortOption } from "../types";

const SORT_OPTIONS: SelectOption[] = [
  { value: "ORDER_ASC", label: "Urutan Tampilan (#1 - #...)" },
  { value: "NAME_ASC", label: "Nama Klien (A - Z)" },
  { value: "NAME_DESC", label: "Nama Klien (Z - A)" },
  { value: "DATE_DESC", label: "Terbaru Ditambahkan" },
  { value: "DATE_ASC", label: "Terlama Ditambahkan" },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: "ALL", label: "Semua Status Showcase" },
  { value: "FEATURED", label: "Hanya Tampil di Portofolio" },
  { value: "HIDDEN", label: "Hanya yang Disembunyikan" },
];

interface PartnerFilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  typeFilter: PartnerTypeFilter;
  onTypeFilterChange: (type: PartnerTypeFilter) => void;
  statusFilter: PartnerStatusFilter;
  onStatusFilterChange: (status: PartnerStatusFilter) => void;
  sortBy: PartnerSortOption;
  onSortByChange: (sort: PartnerSortOption) => void;
  viewMode: "grid" | "table";
  onViewModeChange: (mode: "grid" | "table") => void;
  filteredCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function PartnerFilterToolbar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
  hasActiveFilters,
  onResetFilters,
}: PartnerFilterToolbarProps) {
  const typeTabs: { key: PartnerTypeFilter; label: string }[] = [
    { key: "ALL", label: "Semua" },
    { key: "CLIENT", label: "Klien" },
    { key: "PARTNER", label: "Mitra" },
    { key: "ORG", label: "Institusi" },
    { key: "COLLABORATION", label: "Kolaborasi" },
  ];

  return (
    <div className="space-y-3">
      <div className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="flex-1 max-w-md">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama klien, industri, atau cakupan proyek..."
            leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
            rightIcon={
              search ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Hapus pencarian"
                  className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : undefined
            }
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Select */}
          <div className="w-48 sm:w-52">
            <CustomSelect
              value={statusFilter}
              onChange={(val) => onStatusFilterChange(val as PartnerStatusFilter)}
              options={STATUS_OPTIONS}
              size="sm"
            />
          </div>

          {/* Sort Select */}
          <div className="w-48 sm:w-52">
            <CustomSelect
              value={sortBy}
              onChange={(val) => onSortByChange(val as PartnerSortOption)}
              options={SORT_OPTIONS}
              size="sm"
            />
          </div>

          {/* View Switcher */}
          <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-[#202024] rounded-xl border border-zinc-200/70 dark:border-[#27272a]">
            <Tooltip content="Tampilan Grid Kartu" side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                aria-label="Tampilan Grid Kartu"
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#2a2a30] text-zinc-900 dark:text-white shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip content="Tampilan Tabel Data" side="top">
              <button
                type="button"
                onClick={() => onViewModeChange("table")}
                aria-label="Tampilan Tabel Data"
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                  viewMode === "table"
                    ? "bg-white dark:bg-[#2a2a30] text-zinc-900 dark:text-white shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Category Pills & Filter Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1">
        {/* Type Filter Pills */}
        <div className="flex items-center gap-1 p-1 bg-zinc-100/80 dark:bg-[#202024] rounded-xl border border-zinc-200/60 dark:border-[#27272a] self-start overflow-x-auto max-w-full">
          {typeTabs.map((tab) => {
            const isActive = typeFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => onTypeFilterChange(tab.key)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                  isActive
                    ? "bg-[#800020] text-white shadow-xs font-semibold"
                    : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Counter & Reset Filter Button */}
        <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 self-end sm:self-center">
          <span className="font-mono text-[11px]">
            Menampilkan <strong className="text-zinc-900 dark:text-zinc-100">{filteredCount}</strong> dari {totalCount} entitas
          </span>

          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] rounded"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

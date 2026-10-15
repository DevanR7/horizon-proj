"use client";

import React, { useState, useTransition, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Cpu,
  Plus,
  Search,
  LayoutGrid,
  ListFilter,
  ArrowUpDown,
  X,
} from "lucide-react";
import {
  Button,
  Input,
  toast,
  CustomSelect,
  SelectOption,
  Pagination,
  Tooltip,
} from "@/components/ui";

const ConfirmDialog = dynamic(
  () => import("@/components/ui").then((mod) => mod.ConfirmDialog),
  { ssr: false }
);
import { AdminEmptyState } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem } from "../types";
import {
  deletePillarAction,
  duplicatePillarAction,
  reorderPillarsAction,
} from "../actions";
import { PillarsStatsCards } from "./PillarsStatsCards";
import { PillarCardView } from "./PillarCardView";
import { PillarTableView } from "./PillarTableView";

interface PillarsTabSectionProps {
  initialPillars: PillarItem[];
  openAddSignal?: number;
  onCountChange?: (count: number) => void;
}

export function PillarsTabSection({
  initialPillars,
  openAddSignal = 0,
  onCountChange,
}: PillarsTabSectionProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  const pillarSortOptions: SelectOption[] = useMemo(() => [
    { value: "ORDER_ASC", label: sDict.sortOrderAsc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "ORDER_DESC", label: sDict.sortOrderDesc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "TITLE_ASC", label: sDict.sortPillarTitleAsc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "TITLE_DESC", label: sDict.sortPillarTitleDesc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
  ], [sDict]);

  const [pillars, setPillars] = useState<PillarItem[]>(initialPillars);
  const [pillarSearch, setPillarSearch] = useState("");
  const [pillarSortBy, setPillarSortBy] = useState("ORDER_ASC");
  const [pillarViewMode, setPillarViewMode] = useState<"grid" | "table">("grid");
  const [pillarPage, setPillarPage] = useState(1);
  const [pillarPageSize, setPillarPageSize] = useState(10);

  // Modal States
  const [deletePillarTarget, setDeletePillarTarget] = useState<PillarItem | null>(null);

  const [isPending, startTransition] = useTransition();

  // Reset page when filters change
  useEffect(() => {
    setPillarPage(1);
  }, [pillarSearch, pillarSortBy]);

  // Sync with initial props
  useEffect(() => {
    setPillars(initialPillars);
  }, [initialPillars]);

  // Notify parent of count updates
  useEffect(() => {
    onCountChange?.(pillars.length);
  }, [pillars.length, onCountChange]);

  // Trigger add modal when header signal fires
  useEffect(() => {
    if (openAddSignal > 0) {
      handleOpenAddPillar();
    }
  }, [openAddSignal]);

  // Filtering, Sorting, Pagination
  const filteredPillars = useMemo(() => {
    return pillars
      .filter((p) => {
        if (!pillarSearch) return true;
        const q = pillarSearch.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.specs && p.specs.toLowerCase().includes(q)) ||
          (p.iconName && p.iconName.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        switch (pillarSortBy) {
          case "ORDER_ASC":
            return a.order - b.order;
          case "ORDER_DESC":
            return b.order - a.order;
          case "TITLE_ASC":
            return a.title.localeCompare(b.title);
          case "TITLE_DESC":
            return b.title.localeCompare(a.title);
          default:
            return 0;
        }
      });
  }, [pillars, pillarSearch, pillarSortBy]);

  const paginatedPillars = useMemo(() => {
    const start = (pillarPage - 1) * pillarPageSize;
    return filteredPillars.slice(start, start + pillarPageSize);
  }, [filteredPillars, pillarPage, pillarPageSize]);

  // Handlers
  const handleOpenAddPillar = () => {
    router.push("/admin/pillars-process/pillars/create");
  };

  const handleOpenEditPillar = (item: PillarItem) => {
    router.push(`/admin/pillars-process/pillars/${item.id}/edit`);
  };

  const handleOpenPreviewPillar = (item: PillarItem) => {
    router.push(`/admin/pillars-process/pillars/${item.id}`);
  };

  const handleDuplicatePillar = (item: PillarItem) => {
    startTransition(async () => {
      const res = await duplicatePillarAction(item.id);
      if (res.success && res.pillar) {
        toast.success(sDict.toastPillarDuplicated.replace("{title}", item.title));
        setPillars((prev) => [...prev, res.pillar]);
      } else {
        toast.error(res.error || sDict.toastPillarDuplicateFailed);
      }
    });
  };

  const handleReorderPillars = (fromId: number, toId: number) => {
    const fromIndex = pillars.findIndex((p) => p.id === fromId);
    const toIndex = pillars.findIndex((p) => p.id === toId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

    const previousPillars = [...pillars];
    const newPillars = [...pillars];
    const [moved] = newPillars.splice(fromIndex, 1);
    newPillars.splice(toIndex, 0, moved);

    const reorderedWithUpdatedOrder = newPillars.map((item, idx) => ({
      ...item,
      order: idx,
    }));

    setPillars(reorderedWithUpdatedOrder);

    startTransition(async () => {
      try {
        const res = await reorderPillarsAction(reorderedWithUpdatedOrder.map((p) => p.id));
        if (res.success) {
          toast.success(sDict.toastPillarReordered);
        } else {
          setPillars(previousPillars);
          toast.error(res.error || sDict.toastPillarReorderFailed);
        }
      } catch (err: any) {
        setPillars(previousPillars);
        toast.error(sDict.toastPillarReorderFailed + ": " + err.message);
      }
    });
  };

  const confirmDeletePillar = () => {
    if (!deletePillarTarget) return;
    const targetId = deletePillarTarget.id;
    const targetTitle = deletePillarTarget.title;

    startTransition(async () => {
      const res = await deletePillarAction(targetId);
      if (res.success) {
        toast.success(sDict.toastPillarDeleted.replace("{title}", targetTitle));
        setPillars((prev) => prev.filter((p) => p.id !== targetId));
      } else {
        toast.error(res.error || sDict.toastPillarDeleteFailed);
      }
      setDeletePillarTarget(null);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Summary Cards */}
      <PillarsStatsCards
        pillars={pillars}
        filteredCount={filteredPillars.length}
      />

      {/* Toolbar: Search, Sort, View Toggle */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              value={pillarSearch}
              onChange={(e) => setPillarSearch(e.target.value)}
              placeholder={sDict.searchPillarsPlaceholder}
              className="pl-9.5 pr-8 py-2 text-xs w-full bg-zinc-50 dark:bg-[#121215]"
            />
            {pillarSearch && (
              <Tooltip content={sDict.clearSearchTooltip} side="top">
                <button
                  type="button"
                  onClick={() => setPillarSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer p-1 rounded"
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
                value={pillarSortBy}
                onChange={setPillarSortBy}
                options={pillarSortOptions}
                placeholder={sDict.sortPlaceholder}
              />
            </div>

            {/* View Switcher (Grid vs Table) */}
            <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] shrink-0">
              <Tooltip content={sDict.gridViewTooltip} side="top">
                <button
                  type="button"
                  onClick={() => setPillarViewMode("grid")}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    pillarViewMode === "grid"
                      ? "bg-white dark:bg-[#1f1f23] text-purple-700 dark:text-purple-300 shadow-sm border border-zinc-200/80 dark:border-white/10"
                      : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </Tooltip>
              <Tooltip content={sDict.tableViewTooltip} side="top">
                <button
                  type="button"
                  onClick={() => setPillarViewMode("table")}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    pillarViewMode === "table"
                      ? "bg-white dark:bg-[#1f1f23] text-purple-700 dark:text-purple-300 shadow-sm border border-zinc-200/80 dark:border-white/10"
                      : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <ListFilter className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Results count strip */}
        <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]/60 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5 flex-wrap">
            <span>{sDict.showingLabel}</span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 border border-zinc-200/80 dark:border-white/10 font-mono font-semibold text-zinc-900 dark:text-white text-[11px] leading-none">
              {filteredPillars.length}
            </span>
            <span>{sDict.ofLabel}</span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 border border-zinc-200/80 dark:border-white/10 font-mono font-semibold text-zinc-900 dark:text-white text-[11px] leading-none">
              {pillars.length}
            </span>
            <span>{sDict.pillarsUnit}</span>
          </span>

          {pillarSearch && (
            <button
              type="button"
              onClick={() => setPillarSearch("")}
              className="text-purple-600 dark:text-purple-400 hover:underline font-medium cursor-pointer text-[11px]"
            >
              {sDict.resetSearch}
            </button>
          )}
        </div>
      </div>

      {/* Pillars Main Content */}
      <div className="min-h-[340px] transition-opacity duration-150">
        {filteredPillars.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-6">
            <AdminEmptyState
              icon={<Cpu className="w-8 h-8 text-zinc-400" />}
              title={sDict.emptyPillarsTitle}
              description={
                pillarSearch
                  ? sDict.emptyPillarsDescSearch
                  : sDict.emptyPillarsDescDefault
              }
              action={
                pillarSearch ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPillarSearch("")}
                  >
                    {sDict.resetSearch}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleOpenAddPillar}
                  >
                    {sDict.btnCreateFirstPillar}
                  </Button>
                )
              }
            />
          </div>
        ) : pillarViewMode === "grid" ? (
          <PillarCardView
            pillars={paginatedPillars}
            onEdit={handleOpenEditPillar}
            onDelete={setDeletePillarTarget}
            onPreview={handleOpenPreviewPillar}
            onDuplicate={handleDuplicatePillar}
            isPending={isPending}
          />
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden">
            <PillarTableView
              pillars={paginatedPillars}
              onEdit={handleOpenEditPillar}
              onDelete={setDeletePillarTarget}
              onPreview={handleOpenPreviewPillar}
              onDuplicate={handleDuplicatePillar}
              onReorder={pillarSortBy === "ORDER_ASC" ? handleReorderPillars : undefined}
              isPending={isPending}
            />
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {filteredPillars.length > 0 && (
        <Pagination
          currentPage={pillarPage}
          totalItems={filteredPillars.length}
          pageSize={pillarPageSize}
          pageSizeOptions={[10, 20, 30, 50]}
          onPageChange={setPillarPage}
          onPageSizeChange={setPillarPageSize}
        />
      )}

      {/* Confirm Delete Pillar Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletePillarTarget)}
        onClose={() => setDeletePillarTarget(null)}
        onConfirm={confirmDeletePillar}
        title={sDict.deletePillarConfirmTitle}
        description={sDict.deletePillarConfirmDesc.replace(
          "{title}",
          deletePillarTarget?.title || ""
        )}
        confirmText={sDict.deletePillarConfirmBtn}
        cancelText={sDict.btnCancel}
        variant="danger"
      />
    </div>
  );
}

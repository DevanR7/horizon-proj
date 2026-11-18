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
  Trash2,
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
import { PillarFilterToolbar } from "./PillarFilterToolbar";

const ConfirmDialog = dynamic(
  () => import("@/components/ui/ConfirmDialog").then((mod) => mod.ConfirmDialog),
  { ssr: false }
);
import { AdminEmptyState, AdminFloatingBar } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem } from "../types";
import {
  deletePillarAction,
  duplicatePillarAction,
  reorderPillarsAction,
  bulkDeletePillarsAction,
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

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  const [isPending, startTransition] = useTransition();

  // Reset page and selection when filters change
  useEffect(() => {
    setPillarPage(1);
    setSelectedIds([]);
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

  // Bulk Selection Calculations & Handlers
  const currentPageIds = useMemo(
    () => paginatedPillars.map((p) => p.id),
    [paginatedPillars]
  );
  const isAllSelected =
    currentPageIds.length > 0 &&
    currentPageIds.every((id) => selectedIds.includes(id));

  const handleSelectRow = (id: number, selected: boolean) => {
    setSelectedIds((prev) =>
      selected ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...currentPageIds])));
    } else {
      setSelectedIds((prev) => prev.filter((id) => !currentPageIds.includes(id)));
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await bulkDeletePillarsAction(selectedIds);
      if (res.success) {
        toast.success(
          sDict.toastBulkDeletePillarsSuccess.replace("{count}", String(selectedIds.length))
        );
        setPillars((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
        setSelectedIds([]);
      } else {
        toast.error(res.error || sDict.toastBulkDeletePillarsFailed);
      }
      setBulkDeleteDialogOpen(false);
    });
  };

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

      {/* Toolbar, Table/Grid Content & Pagination */}
      {pillarViewMode === "table" ? (
        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col">
          <PillarFilterToolbar
            search={pillarSearch}
            onSearchChange={setPillarSearch}
            sortBy={pillarSortBy}
            onSortByChange={setPillarSortBy}
            sortOptions={pillarSortOptions}
            viewMode={pillarViewMode}
            onViewModeChange={setPillarViewMode}
            filteredCount={filteredPillars.length}
            totalCount={pillars.length}
            onResetSearch={() => setPillarSearch("")}
            selectedCount={selectedIds.length}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
            integrated={true}
          />
          <div className="min-h-[340px] flex-1">
            {filteredPillars.length === 0 ? (
              <div className="p-8">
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
            ) : (
              <PillarTableView
                pillars={paginatedPillars}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                onEdit={handleOpenEditPillar}
                onDelete={setDeletePillarTarget}
                onPreview={handleOpenPreviewPillar}
                onDuplicate={handleDuplicatePillar}
                onReorder={pillarSortBy === "ORDER_ASC" ? handleReorderPillars : undefined}
                isPending={isPending}
              />
            )}
          </div>
          {filteredPillars.length > 0 && (
            <Pagination
              currentPage={pillarPage}
              totalItems={filteredPillars.length}
              pageSize={pillarPageSize}
              pageSizeOptions={[10, 20, 30, 50]}
              onPageChange={setPillarPage}
              onPageSizeChange={setPillarPageSize}
              integrated={true}
            />
          )}
        </div>
      ) : (
        <>
          <PillarFilterToolbar
            search={pillarSearch}
            onSearchChange={setPillarSearch}
            sortBy={pillarSortBy}
            onSortByChange={setPillarSortBy}
            sortOptions={pillarSortOptions}
            viewMode={pillarViewMode}
            onViewModeChange={setPillarViewMode}
            filteredCount={filteredPillars.length}
            totalCount={pillars.length}
            onResetSearch={() => setPillarSearch("")}
            selectedCount={selectedIds.length}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
          />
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
            ) : (
              <PillarCardView
                pillars={paginatedPillars}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onEdit={handleOpenEditPillar}
                onDelete={setDeletePillarTarget}
                onPreview={handleOpenPreviewPillar}
                onDuplicate={handleDuplicatePillar}
                isPending={isPending}
              />
            )}
          </div>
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
        </>
      )}

      {/* Floating Action Bar for Bulk Selection */}
      {selectedIds.length > 0 && (
        <AdminFloatingBar
          show={true}
          status="changed"
          message={sDict.bulkSelectedPillarsCount.replace("{count}", String(selectedIds.length))}
          description={sDict.bulkSelectedPillarsDesc}
          saveLabel={sDict.bulkDeletePillarsBtn}
          saveIcon={<Trash2 className="w-4 h-4" />}
          onSave={() => setBulkDeleteDialogOpen(true)}
          isLoading={isPending}
          onCancel={() => setSelectedIds([])}
          cancelLabel={sDict.deselectAll}
          enableKeyboardShortcut={false}
        />
      )}

      {/* Confirm Delete Pillar Dialog (Single) */}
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

      {/* Confirm Delete Pillar Dialog (Bulk) */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={sDict.bulkDeletePillarsDialogTitle.replace("{count}", String(selectedIds.length))}
        description={sDict.bulkDeletePillarsDialogDesc.replace("{count}", String(selectedIds.length))}
        confirmText={sDict.bulkDeletePillarsConfirmBtn}
        cancelText={sDict.btnCancel}
        isLoading={isPending}
        variant="danger"
      />
    </div>
  );
}

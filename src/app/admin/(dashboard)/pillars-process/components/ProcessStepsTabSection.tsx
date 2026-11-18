"use client";

import React, { useState, useTransition, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Workflow,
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
import { ProcessFilterToolbar } from "./ProcessFilterToolbar";

const ConfirmDialog = dynamic(
  () => import("@/components/ui/ConfirmDialog").then((mod) => mod.ConfirmDialog),
  { ssr: false }
);
import { AdminEmptyState, AdminFloatingBar } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { StepItem } from "../types";
import {
  deleteProcessStepAction,
  duplicateProcessStepAction,
  reorderProcessStepsAction,
  bulkDeleteProcessStepsAction,
} from "../actions";
import { ProcessStatsCards } from "./ProcessStatsCards";
import { ProcessCardView } from "./ProcessCardView";
import { ProcessTableView } from "./ProcessTableView";

interface ProcessStepsTabSectionProps {
  initialSteps: StepItem[];
  openAddSignal?: number;
  onCountChange?: (count: number) => void;
}

export function ProcessStepsTabSection({
  initialSteps,
  openAddSignal = 0,
  onCountChange,
}: ProcessStepsTabSectionProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  const stepSortOptions: SelectOption[] = useMemo(() => [
    { value: "ORDER_ASC", label: sDict.sortOrderAsc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "ORDER_DESC", label: sDict.sortOrderDesc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "STEP_ASC", label: sDict.sortStepNumberAsc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { value: "TITLE_ASC", label: sDict.sortStepTitleAsc, icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
  ], [sDict]);

  const [steps, setSteps] = useState<StepItem[]>(initialSteps);
  const [stepSearch, setStepSearch] = useState("");
  const [stepSortBy, setStepSortBy] = useState("ORDER_ASC");
  const [stepViewMode, setStepViewMode] = useState<"grid" | "table">("grid");
  const [stepPage, setStepPage] = useState(1);
  const [stepPageSize, setStepPageSize] = useState(10);

  // Modal States
  const [deleteStepTarget, setDeleteStepTarget] = useState<StepItem | null>(null);

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  const [isPending, startTransition] = useTransition();

  // Reset page and selection when filters change
  useEffect(() => {
    setStepPage(1);
    setSelectedIds([]);
  }, [stepSearch, stepSortBy]);

  // Sync with initial props
  useEffect(() => {
    setSteps(initialSteps);
  }, [initialSteps]);

  // Notify parent of count updates
  useEffect(() => {
    onCountChange?.(steps.length);
  }, [steps.length, onCountChange]);

  // Trigger add modal when header signal fires
  useEffect(() => {
    if (openAddSignal > 0) {
      handleOpenAddStep();
    }
  }, [openAddSignal]);

  // Filtering, Sorting, Pagination
  const filteredSteps = useMemo(() => {
    return steps
      .filter((s) => {
        if (!stepSearch) return true;
        const q = stepSearch.toLowerCase();
        return (
          s.stepNumber.toLowerCase().includes(q) ||
          s.phase.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          (s.deliverable && s.deliverable.toLowerCase().includes(q)) ||
          (s.iconName && s.iconName.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        switch (stepSortBy) {
          case "ORDER_ASC":
            return a.order - b.order;
          case "ORDER_DESC":
            return b.order - a.order;
          case "STEP_ASC":
            return a.stepNumber.localeCompare(b.stepNumber);
          case "TITLE_ASC":
            return a.title.localeCompare(b.title);
          default:
            return 0;
        }
      });
  }, [steps, stepSearch, stepSortBy]);

  const paginatedSteps = useMemo(() => {
    const start = (stepPage - 1) * stepPageSize;
    return filteredSteps.slice(start, start + stepPageSize);
  }, [filteredSteps, stepPage, stepPageSize]);

  // Bulk Selection Calculations & Handlers
  const currentPageIds = useMemo(
    () => paginatedSteps.map((s) => s.id),
    [paginatedSteps]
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
      const res = await bulkDeleteProcessStepsAction(selectedIds);
      if (res.success) {
        toast.success(
          sDict.toastBulkDeleteStepsSuccess.replace("{count}", String(selectedIds.length))
        );
        setSteps((prev) => prev.filter((s) => !selectedIds.includes(s.id)));
        setSelectedIds([]);
      } else {
        toast.error(res.error || sDict.toastBulkDeleteStepsFailed);
      }
      setBulkDeleteDialogOpen(false);
    });
  };

  // Handlers
  const handleOpenAddStep = () => {
    router.push("/admin/pillars-process/process/create");
  };

  const handleOpenEditStep = (item: StepItem) => {
    router.push(`/admin/pillars-process/process/${item.id}/edit`);
  };

  const handleOpenPreviewStep = (item: StepItem) => {
    router.push(`/admin/pillars-process/process/${item.id}`);
  };

  const handleDuplicateStep = (item: StepItem) => {
    startTransition(async () => {
      const res = await duplicateProcessStepAction(item.id);
      if (res.success && res.step) {
        toast.success(sDict.toastStepDuplicated.replace("{title}", item.title));
        setSteps((prev) => [...prev, res.step]);
      } else {
        toast.error(res.error || sDict.toastStepDuplicateFailed);
      }
    });
  };

  const handleReorderSteps = (fromId: number, toId: number) => {
    const fromIndex = steps.findIndex((s) => s.id === fromId);
    const toIndex = steps.findIndex((s) => s.id === toId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

    const previousSteps = [...steps];
    const newSteps = [...steps];
    const [moved] = newSteps.splice(fromIndex, 1);
    newSteps.splice(toIndex, 0, moved);

    const reorderedWithUpdatedOrder = newSteps.map((item, idx) => ({
      ...item,
      order: idx,
    }));

    setSteps(reorderedWithUpdatedOrder);

    startTransition(async () => {
      try {
        const res = await reorderProcessStepsAction(reorderedWithUpdatedOrder.map((s) => s.id));
        if (res.success) {
          toast.success(sDict.toastStepReordered);
        } else {
          setSteps(previousSteps);
          toast.error(res.error || sDict.toastStepReorderFailed);
        }
      } catch (err: any) {
        setSteps(previousSteps);
        toast.error(sDict.toastStepReorderFailed + ": " + err.message);
      }
    });
  };

  const confirmDeleteStep = () => {
    if (!deleteStepTarget) return;
    const targetId = deleteStepTarget.id;
    const targetTitle = deleteStepTarget.title;

    startTransition(async () => {
      const res = await deleteProcessStepAction(targetId);
      if (res.success) {
        toast.success(sDict.toastStepDeleted.replace("{title}", targetTitle));
        setSteps((prev) => prev.filter((s) => s.id !== targetId));
      } else {
        toast.error(res.error || sDict.toastStepDeleteFailed);
      }
      setDeleteStepTarget(null);
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Summary Cards */}
      <ProcessStatsCards
        steps={steps}
        filteredCount={filteredSteps.length}
      />

      {/* Toolbar, Table/Grid Content & Pagination */}
      {stepViewMode === "table" ? (
        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col">
          <ProcessFilterToolbar
            search={stepSearch}
            onSearchChange={setStepSearch}
            sortBy={stepSortBy}
            onSortByChange={setStepSortBy}
            sortOptions={stepSortOptions}
            viewMode={stepViewMode}
            onViewModeChange={setStepViewMode}
            filteredCount={filteredSteps.length}
            totalCount={steps.length}
            onResetSearch={() => setStepSearch("")}
            selectedCount={selectedIds.length}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
            integrated={true}
          />
          <div className="min-h-[340px] flex-1">
            {filteredSteps.length === 0 ? (
              <div className="p-8">
                <AdminEmptyState
                  icon={<Workflow className="w-8 h-8 text-zinc-400" />}
                  title={sDict.emptyStepsTitle}
                  description={
                    stepSearch
                      ? sDict.emptyStepsDescSearch
                      : sDict.emptyStepsDescDefault
                  }
                  action={
                    stepSearch ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setStepSearch("")}
                      >
                        {sDict.resetSearch}
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleOpenAddStep}
                      >
                        {sDict.btnCreateFirstStep}
                      </Button>
                    )
                  }
                />
              </div>
            ) : (
              <ProcessTableView
                steps={paginatedSteps}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                onEdit={handleOpenEditStep}
                onDelete={setDeleteStepTarget}
                onPreview={handleOpenPreviewStep}
                onDuplicate={handleDuplicateStep}
                onReorder={stepSortBy === "ORDER_ASC" ? handleReorderSteps : undefined}
                isPending={isPending}
              />
            )}
          </div>
          {filteredSteps.length > 0 && (
            <Pagination
              currentPage={stepPage}
              totalItems={filteredSteps.length}
              pageSize={stepPageSize}
              pageSizeOptions={[10, 20, 30, 50]}
              onPageChange={setStepPage}
              onPageSizeChange={setStepPageSize}
              integrated={true}
            />
          )}
        </div>
      ) : (
        <>
          <ProcessFilterToolbar
            search={stepSearch}
            onSearchChange={setStepSearch}
            sortBy={stepSortBy}
            onSortByChange={setStepSortBy}
            sortOptions={stepSortOptions}
            viewMode={stepViewMode}
            onViewModeChange={setStepViewMode}
            filteredCount={filteredSteps.length}
            totalCount={steps.length}
            onResetSearch={() => setStepSearch("")}
            selectedCount={selectedIds.length}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
          />
          <div className="min-h-[340px] transition-opacity duration-150">
            {filteredSteps.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-6">
                <AdminEmptyState
                  icon={<Workflow className="w-8 h-8 text-zinc-400" />}
                  title={sDict.emptyStepsTitle}
                  description={
                    stepSearch
                      ? sDict.emptyStepsDescSearch
                      : sDict.emptyStepsDescDefault
                  }
                  action={
                    stepSearch ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setStepSearch("")}
                      >
                        {sDict.resetSearch}
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleOpenAddStep}
                      >
                        {sDict.btnCreateFirstStep}
                      </Button>
                    )
                  }
                />
              </div>
            ) : (
              <ProcessCardView
                steps={paginatedSteps}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onEdit={handleOpenEditStep}
                onDelete={setDeleteStepTarget}
                onPreview={handleOpenPreviewStep}
                onDuplicate={handleDuplicateStep}
                isPending={isPending}
              />
            )}
          </div>
          {filteredSteps.length > 0 && (
            <Pagination
              currentPage={stepPage}
              totalItems={filteredSteps.length}
              pageSize={stepPageSize}
              pageSizeOptions={[10, 20, 30, 50]}
              onPageChange={setStepPage}
              onPageSizeChange={setStepPageSize}
            />
          )}
        </>
      )}

      {/* Floating Action Bar for Bulk Selection */}
      {selectedIds.length > 0 && (
        <AdminFloatingBar
          show={true}
          status="changed"
          message={sDict.bulkSelectedStepsCount.replace("{count}", String(selectedIds.length))}
          description={sDict.bulkSelectedStepsDesc}
          saveLabel={sDict.bulkDeleteStepsBtn}
          saveIcon={<Trash2 className="w-4 h-4" />}
          onSave={() => setBulkDeleteDialogOpen(true)}
          isLoading={isPending}
          onCancel={() => setSelectedIds([])}
          cancelLabel={sDict.deselectAll}
          enableKeyboardShortcut={false}
        />
      )}

      {/* Confirm Delete Step Dialog (Single) */}
      <ConfirmDialog
        isOpen={Boolean(deleteStepTarget)}
        onClose={() => setDeleteStepTarget(null)}
        onConfirm={confirmDeleteStep}
        title={sDict.deleteStepConfirmTitle}
        description={sDict.deleteStepConfirmDesc.replace(
          "{title}",
          deleteStepTarget?.title || ""
        )}
        confirmText={sDict.deleteStepConfirmBtn}
        cancelText={sDict.btnCancel}
        variant="danger"
      />

      {/* Confirm Delete Step Dialog (Bulk) */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={sDict.bulkDeleteStepsDialogTitle.replace("{count}", String(selectedIds.length))}
        description={sDict.bulkDeleteStepsDialogDesc.replace("{count}", String(selectedIds.length))}
        confirmText={sDict.bulkDeleteStepsConfirmBtn}
        cancelText={sDict.btnCancel}
        isLoading={isPending}
        variant="danger"
      />
    </div>
  );
}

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
import { StepItem } from "../types";
import {
  deleteProcessStepAction,
  duplicateProcessStepAction,
  reorderProcessStepsAction,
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

  const [isPending, startTransition] = useTransition();

  // Reset page when filters change
  useEffect(() => {
    setStepPage(1);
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

      {/* Toolbar: Search, Sort, View Toggle */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              value={stepSearch}
              onChange={(e) => setStepSearch(e.target.value)}
              placeholder={sDict.searchProcessPlaceholder}
              className="pl-9.5 pr-8 py-2 text-xs w-full bg-zinc-50 dark:bg-[#121215]"
            />
            {stepSearch && (
              <Tooltip content={sDict.clearSearchTooltip} side="top">
                <button
                  type="button"
                  onClick={() => setStepSearch("")}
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
                value={stepSortBy}
                onChange={setStepSortBy}
                options={stepSortOptions}
                placeholder={sDict.sortPlaceholder}
              />
            </div>

            {/* View Switcher (Grid vs Table) */}
            <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] shrink-0">
              <Tooltip content={sDict.gridViewTooltip} side="top">
                <button
                  type="button"
                  onClick={() => setStepViewMode("grid")}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    stepViewMode === "grid"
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
                  onClick={() => setStepViewMode("table")}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    stepViewMode === "table"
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
              {filteredSteps.length}
            </span>
            <span>{sDict.ofLabel}</span>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-white/10 border border-zinc-200/80 dark:border-white/10 font-mono font-semibold text-zinc-900 dark:text-white text-[11px] leading-none">
              {steps.length}
            </span>
            <span>{sDict.processUnit}</span>
          </span>

          {stepSearch && (
            <button
              type="button"
              onClick={() => setStepSearch("")}
              className="text-purple-600 dark:text-purple-400 hover:underline font-medium cursor-pointer text-[11px]"
            >
              {sDict.resetSearch}
            </button>
          )}
        </div>
      </div>

      {/* Process Main Content */}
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
        ) : stepViewMode === "grid" ? (
          <ProcessCardView
            steps={paginatedSteps}
            onEdit={handleOpenEditStep}
            onDelete={setDeleteStepTarget}
            onPreview={handleOpenPreviewStep}
            onDuplicate={handleDuplicateStep}
            isPending={isPending}
          />
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden">
            <ProcessTableView
              steps={paginatedSteps}
              onEdit={handleOpenEditStep}
              onDelete={setDeleteStepTarget}
              onPreview={handleOpenPreviewStep}
              onDuplicate={handleDuplicateStep}
              onReorder={stepSortBy === "ORDER_ASC" ? handleReorderSteps : undefined}
              isPending={isPending}
            />
          </div>
        )}
      </div>

      {/* Pagination Controls */}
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

      {/* Confirm Delete Step Dialog */}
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
    </div>
  );
}

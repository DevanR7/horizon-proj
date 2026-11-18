"use client";

import React, { useState, useTransition, useMemo } from "react";
import { BarChart2, Radio, ExternalLink, Plus, Trash2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, toast, Pagination } from "@/components/ui";
import {
  AdminPageHeader,
  TabSwitcher,
  AdminEmptyState,
  AdminFloatingActionButton,
  AdminFloatingBar,
} from "@/components/admin";
import {
  deleteMetricAction,
  duplicateMetricAction,
  saveTelemetryAction,
  reorderMetricsAction,
  bulkDeleteMetricsAction,
} from "./actions";
import dynamic from "next/dynamic";
import { MetricsStatsCards, MetricItem } from "./components/MetricsStatsCards";
import { MetricCardView } from "./components/MetricCardView";
import { MetricTableView } from "./components/MetricTableView";
import type { TelemetryConfig } from "./components/TelemetrySettingsCard";
import {
  MetricsFilterToolbar,
  METRIC_SORT_OPTIONS,
  getMetricSortOptions,
} from "./components/MetricsFilterToolbar";
import { useLanguage } from "@/context/LanguageContext";

const TelemetrySettingsCard = dynamic(
  () => import("./components/TelemetrySettingsCard").then((m) => m.TelemetrySettingsCard),
  { ssr: false }
);

const ConfirmDialog = dynamic(
  () => import("@/components/ui/ConfirmDialog").then((m) => m.ConfirmDialog),
  { ssr: false }
);

export function MetricsClient({
  initialMetrics,
  initialTelemetry,
}: {
  initialMetrics: MetricItem[];
  initialTelemetry?: TelemetryConfig;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const sDict = t.admin.metrics;
  const sortOptions = useMemo(() => getMetricSortOptions(t), [t]);
  const [activeTab, setActiveTab] = useState<"METRICS" | "TELEMETRY">("METRICS");

  // Metrics Data & Filter State
  const [metrics, setMetrics] = useState<MetricItem[]>(initialMetrics);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("ORDER_ASC");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Telemetry Config State
  const [telemetry, setTelemetry] = useState<TelemetryConfig>(
    initialTelemetry || { githubUsername: "DevanR7", discordUserId: "", wakatimeUser: "" }
  );

  // Modals & Confirmation States
  const [deleteTarget, setDeleteTarget] = useState<MetricItem | null>(null);

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  const [isPending, startTransition] = useTransition();

  // Reset page and selection on search, sort or tab change
  React.useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [search, sortBy, activeTab]);

  // Sync initial metrics
  React.useEffect(() => {
    setMetrics(initialMetrics);
  }, [initialMetrics]);

  // Filtered & Sorted Metrics
  const filteredMetrics = useMemo(() => {
    return metrics
      .filter((m) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          m.label.toLowerCase().includes(q) ||
          m.value.toString().includes(q) ||
          (m.prefix && m.prefix.toLowerCase().includes(q)) ||
          (m.suffix && m.suffix.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "ORDER_ASC":
            return a.order - b.order;
          case "ORDER_DESC":
            return b.order - a.order;
          case "VALUE_DESC":
            return b.value - a.value;
          case "LABEL_ASC":
            return a.label.localeCompare(b.label);
          default:
            return 0;
        }
      });
  }, [metrics, search, sortBy]);

  // Paginated Slice
  const paginatedMetrics = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredMetrics.slice(start, start + pageSize);
  }, [filteredMetrics, currentPage, pageSize]);

  // Bulk Selection Calculations & Handlers
  const currentPageIds = useMemo(
    () => paginatedMetrics.map((m) => m.id),
    [paginatedMetrics]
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
      const res = await bulkDeleteMetricsAction(selectedIds);
      if (res.success) {
        toast.success(
          sDict.toastBulkDeleteSuccess.replace("{count}", String(selectedIds.length))
        );
        setMetrics((prev) => prev.filter((m) => !selectedIds.includes(m.id)));
        setSelectedIds([]);
      } else {
        toast.error(res.error || sDict.toastBulkDeleteFailed);
      }
      setBulkDeleteDialogOpen(false);
    });
  };

  // Handlers
  const handleOpenAdd = () => {
    router.push("/admin/metrics/create");
  };

  const handleOpenEdit = (metric: MetricItem) => {
    router.push(`/admin/metrics/${metric.id}/edit`);
  };

  const handleOpenPreview = (metric: MetricItem) => {
    router.push(`/admin/metrics/${metric.id}`);
  };

  const handleDuplicate = (metric: MetricItem) => {
    startTransition(async () => {
      const res = await duplicateMetricAction(metric.id);
      if (res.success && res.metric) {
        toast.success(sDict.toastDuplicated.replace("{label}", metric.label));
        setMetrics((prev) => [...prev, res.metric!]);
      } else {
        toast.error(res.error || sDict.toastDuplicateFailed);
      }
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const targetLabel = deleteTarget.label;

    startTransition(async () => {
      const res = await deleteMetricAction(targetId);
      if (res.success) {
        toast.success(sDict.toastDeleted.replace("{label}", targetLabel));
        setMetrics((prev) => prev.filter((m) => m.id !== targetId));
      } else {
        toast.error(res.error || sDict.toastDeleteFailed);
      }
      setDeleteTarget(null);
    });
  };

  const handleReorder = (fromId: number, toId: number) => {
    const fromIndex = metrics.findIndex((m) => m.id === fromId);
    const toIndex = metrics.findIndex((m) => m.id === toId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

    const previousMetrics = [...metrics];
    const newMetrics = [...metrics];
    const [moved] = newMetrics.splice(fromIndex, 1);
    newMetrics.splice(toIndex, 0, moved);

    const reorderedWithUpdatedOrder = newMetrics.map((item, idx) => ({
      ...item,
      order: idx,
    }));

    setMetrics(reorderedWithUpdatedOrder);

    startTransition(async () => {
      try {
        const res = await reorderMetricsAction(reorderedWithUpdatedOrder.map((m) => m.id));
        if (res.success) {
          toast.success(sDict.toastReordered);
        } else {
          setMetrics(previousMetrics);
          toast.error(res.error || sDict.toastReorderFailed);
        }
      } catch (err: any) {
        setMetrics(previousMetrics);
        toast.error(sDict.toastReorderFailed + ": " + err.message);
      }
    });
  };

  const handleSaveTelemetry = async (formData: FormData) => {
    startTransition(async () => {
      const res = await saveTelemetryAction(formData);
      if (res.success) {
        toast.success(sDict.toastTelemetrySaved);
        setTelemetry({
          githubUsername: (formData.get("githubUsername") as string) || "",
          discordUserId: (formData.get("discordUserId") as string) || "",
          wakatimeUser: (formData.get("wakatimeUser") as string) || "",
        });
      } else {
        toast.error(res.error || sDict.toastTelemetryFailed);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 font-sans pb-16">
      {/* 1. Page Header */}
      <AdminPageHeader
        category={sDict.category}
        badgeText={sDict.badgeText}
        title={sDict.pageTitle}
        subtitle={sDict.pageSubtitle}
        actions={
          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>{sDict.viewHome}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
            <Link
              href="/admin/metrics/create"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] dark:from-[#6b081e] dark:via-[#800020] dark:to-[#8e0f28] hover:brightness-110 shadow-md shadow-[#800020]/20 border border-[#a51d35]/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{sDict.createTitle}</span>
            </Link>
          </div>
        }
      />

      {/* 2. Primary Tabs */}
      <TabSwitcher<"METRICS" | "TELEMETRY">
        activeTab={activeTab}
        onChange={setActiveTab}
        size="md"
        tabs={[
          {
            id: "METRICS",
            label: sDict.tabMetrics,
            icon: <BarChart2 className="w-3.5 h-3.5 text-purple-500" />,
            badge: metrics.length,
          },
          {
            id: "TELEMETRY",
            label: sDict.tabTelemetry,
            icon: <Radio className="w-3.5 h-3.5 text-emerald-500" />,
            badge: sDict.telemetryLiveBadge,
          },
        ]}
      />

      {/* TAB 1: METRICS & ANIMATED COUNTERS */}
      {activeTab === "METRICS" && (
        <div className="flex flex-col gap-6">
          {/* KPI Summary Cards */}
          <MetricsStatsCards
            metrics={metrics}
            filteredCount={filteredMetrics.length}
          />

          {/* Main Metrics Content: Empty / Grid / Table */}
          {viewMode === "table" ? (
            <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col">
              <MetricsFilterToolbar
                search={search}
                onSearchChange={setSearch}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                sortOptions={sortOptions}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                filteredCount={filteredMetrics.length}
                totalCount={metrics.length}
                onResetSearch={() => setSearch("")}
                selectedCount={selectedIds.length}
                isAllSelected={isAllSelected}
                onSelectAll={handleSelectAll}
                integrated={true}
              />
              <div className="min-h-[340px] flex-1">
                {filteredMetrics.length === 0 ? (
                  <div className="p-8">
                    <AdminEmptyState
                      icon={<BarChart2 className="w-8 h-8 text-zinc-400" />}
                      title={sDict.emptyTitle}
                      description={
                        search
                          ? sDict.emptyDescQuery.replace("{query}", search)
                          : sDict.emptyDescDefault
                      }
                      action={
                        search ? (
                          <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
                            {sDict.resetSearch}
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={handleOpenAdd}
                          >
                            {sDict.createFirstMetric}
                          </Button>
                        )
                      }
                    />
                  </div>
                ) : (
                  <MetricTableView
                    metrics={paginatedMetrics}
                    selectedIds={selectedIds}
                    onSelectRow={handleSelectRow}
                    onSelectAll={handleSelectAll}
                    onEdit={handleOpenEdit}
                    onDelete={(m) => setDeleteTarget(m)}
                    onPreview={handleOpenPreview}
                    onDuplicate={handleDuplicate}
                    onReorder={sortBy === "ORDER_ASC" ? handleReorder : undefined}
                    isPending={isPending}
                  />
                )}
              </div>
              {filteredMetrics.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalItems={filteredMetrics.length}
                  pageSize={pageSize}
                  pageSizeOptions={[5, 10, 20, 30]}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                  integrated={true}
                />
              )}
            </div>
          ) : (
            <>
              <MetricsFilterToolbar
                search={search}
                onSearchChange={setSearch}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                sortOptions={sortOptions}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                filteredCount={filteredMetrics.length}
                totalCount={metrics.length}
                onResetSearch={() => setSearch("")}
                selectedCount={selectedIds.length}
                isAllSelected={isAllSelected}
                onSelectAll={handleSelectAll}
              />
              <div className="min-h-[340px] transition-opacity duration-150">
                {filteredMetrics.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-6">
                    <AdminEmptyState
                      icon={<BarChart2 className="w-8 h-8 text-zinc-400" />}
                      title={sDict.emptyTitle}
                      description={
                        search
                          ? sDict.emptyDescQuery.replace("{query}", search)
                          : sDict.emptyDescDefault
                      }
                      action={
                        search ? (
                          <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
                            {sDict.resetSearch}
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={handleOpenAdd}
                          >
                            {sDict.createFirstMetric}
                          </Button>
                        )
                      }
                    />
                  </div>
                ) : (
                  <MetricCardView
                    metrics={paginatedMetrics}
                    selectedIds={selectedIds}
                    onSelectRow={handleSelectRow}
                    onEdit={handleOpenEdit}
                    onDelete={(m) => setDeleteTarget(m)}
                    onPreview={handleOpenPreview}
                    onDuplicate={handleDuplicate}
                    isPending={isPending}
                  />
                )}
              </div>
              {filteredMetrics.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalItems={filteredMetrics.length}
                  pageSize={pageSize}
                  pageSizeOptions={[5, 10, 20, 30]}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                />
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: LIVE TELEMETRY INTEGRATION */}
      {activeTab === "TELEMETRY" && (
        <div className="animate-in fade-in-50 duration-200">
          <TelemetrySettingsCard
            telemetry={telemetry}
            onSave={handleSaveTelemetry}
            isPending={isPending}
          />
        </div>
      )}

      {/* Floating Action Bar for Bulk Selection */}
      {activeTab === "METRICS" && selectedIds.length > 0 && (
        <AdminFloatingBar
          show={true}
          status="changed"
          message={sDict.bulkSelectedCount.replace("{count}", String(selectedIds.length))}
          description={sDict.bulkSelectedDesc}
          saveLabel={sDict.bulkDeleteBtn}
          saveIcon={<Trash2 className="w-4 h-4" />}
          onSave={() => setBulkDeleteDialogOpen(true)}
          isLoading={isPending}
          onCancel={() => setSelectedIds([])}
          cancelLabel={sDict.deselectAll}
          enableKeyboardShortcut={false}
        />
      )}

      {/* Standalone Action Floating Button */}
      {activeTab === "METRICS" && (
        <AdminFloatingActionButton
          href="/admin/metrics/create"
          label={sDict.createTitle}
          icon={<Plus className="w-5 h-5" />}
          variant="primary"
          hideOnDesktop={true}
          mobileRound={true}
        />
      )}

      {/* Reusable Confirm Dialog (Single) */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={sDict.deleteConfirmTitle}
        description={sDict.deleteConfirmDesc.replace("{label}", deleteTarget?.label || "")}
        confirmText={sDict.deleteConfirmBtn}
        cancelText={sDict.btnCancel}
      />

      {/* Reusable Confirm Dialog (Bulk) */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={sDict.bulkDeleteDialogTitle.replace("{count}", String(selectedIds.length))}
        description={sDict.bulkDeleteDialogDesc.replace("{count}", String(selectedIds.length))}
        confirmText={sDict.bulkDeleteConfirmBtn}
        cancelText={sDict.btnCancel}
        isLoading={isPending}
        variant="danger"
      />
    </div>
  );
}

export default MetricsClient;

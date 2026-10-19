"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Users2, Sliders, ExternalLink } from "lucide-react";
import { Button, toast, Pagination, ConfirmDialog } from "@/components/ui";
import { useDebounce } from "@/hooks/useDebounce";
import { useLanguage } from "@/context/LanguageContext";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminFloatingActionButton,
} from "@/components/admin";
import {
  deleteActivityAction,
  toggleActivityCurrentAction,
  toggleActivityFeaturedAction,
  duplicateActivityAction,
  reorderActivitiesAction,
} from "./actions";
import { ActivityItem } from "./types";
import { ActivityStatsCards } from "./components/ActivityStatsCards";
import { ActivityFilterToolbar } from "./components/ActivityFilterToolbar";
import { ActivityTimelineView } from "./components/ActivityTimelineView";
import { ActivityTableView } from "./components/ActivityTableView";

interface ActivitiesClientProps {
  initialActivities: ActivityItem[];
}

export function ActivitiesClient({ initialActivities }: ActivitiesClientProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [activities, setActivities] =
    useState<ActivityItem[]>(initialActivities);

  React.useEffect(() => {
    setActivities(initialActivities);
  }, [initialActivities]);

  // Filtering & Sorting State
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [selectedType, setSelectedType] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("ORDER_ASC");
  const [viewMode, setViewMode] = useState<"timeline" | "table">("timeline");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Delete target state
  const [deleteTarget, setDeleteTarget] = useState<ActivityItem | null>(null);
  const [isPending, startTransition] = useTransition();

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedType, statusFilter, sortBy]);

  // Filtered & Sorted Activities
  const filteredActivities = useMemo(() => {
    return activities
      .filter((item) => {
        // Type filter
        if (selectedType !== "ALL" && item.type !== selectedType) {
          return false;
        }

        // Status filter
        if (statusFilter === "CURRENT" && !item.isCurrent) {
          return false;
        }
        if (statusFilter === "COMPLETED" && item.isCurrent) {
          return false;
        }
        if (statusFilter === "HAS_ATTACHMENT" && !item.attachmentUrl) {
          return false;
        }
        if (statusFilter === "FEATURED" && !item.isFeatured) {
          return false;
        }

        // Search query
        if (!debouncedSearch) return true;
        const q = debouncedSearch.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.organization.toLowerCase().includes(q) ||
          (item.role && item.role.toLowerCase().includes(q)) ||
          (item.skills && item.skills.toLowerCase().includes(q)) ||
          (item.description && item.description.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === "ORDER_ASC") {
          return (a.order ?? 0) - (b.order ?? 0);
        }
        if (sortBy === "DATE_DESC") {
          return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        }
        if (sortBy === "DATE_ASC") {
          return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
        }
        if (sortBy === "TITLE_ASC") {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === "ORG_ASC") {
          return a.organization.localeCompare(b.organization);
        }
        return 0;
      });
  }, [activities, debouncedSearch, selectedType, statusFilter, sortBy]);

  const paginatedActivities = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredActivities.slice(start, start + pageSize);
  }, [filteredActivities, currentPage, pageSize]);

  // Standalone Navigation Handlers
  const handleOpenAdd = () => {
    if (selectedType !== "ALL") {
      router.push(`/admin/activities/create?type=${selectedType}`);
    } else {
      router.push("/admin/activities/create");
    }
  };

  const handleOpenAddWithCategory = (category: string) => {
    router.push(`/admin/activities/create?type=${category}`);
  };

  const handleOpenEdit = (act: ActivityItem) => {
    router.push(`/admin/activities/${act.id}/edit`);
  };

  const handleOpenPreview = (act: ActivityItem) => {
    router.push(`/admin/activities/${act.id}`);
  };

  const handleToggleCurrent = async (act: ActivityItem) => {
    const nextStatus = !act.isCurrent;
    setActivities((prev) =>
      prev.map((a) =>
        a.id === act.id
          ? { ...a, isCurrent: nextStatus, endDate: nextStatus ? null : a.endDate }
          : a
      )
    );

    const res = await toggleActivityCurrentAction(act.id, nextStatus);
    if (res.success) {
      toast.success(
        nextStatus
          ? t.admin.activities.toastStatusActive.replace("{title}", act.title)
          : t.admin.activities.toastStatusCompleted.replace("{title}", act.title)
      );
    } else {
      setActivities((prev) =>
        prev.map((a) => (a.id === act.id ? act : a))
      );
      toast.error(res.error || t.admin.activities.toastStatusFailed);
    }
  };

  const handleToggleFeatured = async (act: ActivityItem) => {
    const nextStatus = !act.isFeatured;
    setActivities((prev) =>
      prev.map((a) => (a.id === act.id ? { ...a, isFeatured: nextStatus } : a))
    );

    const res = await toggleActivityFeaturedAction(act.id, nextStatus);
    if (res.success) {
      toast.success(
        nextStatus
          ? t.admin.activities.toastFeaturedOn.replace("{title}", act.title)
          : t.admin.activities.toastFeaturedOff.replace("{title}", act.title)
      );
    } else {
      setActivities((prev) =>
        prev.map((a) => (a.id === act.id ? act : a))
      );
      toast.error(res.error || t.admin.activities.toastFeaturedFailed);
    }
  };

  const handleDuplicate = (act: ActivityItem) => {
    startTransition(async () => {
      const res = await duplicateActivityAction(act.id);
      if (res.success && res.activity) {
        toast.success(t.admin.activities.toastDuplicated.replace("{title}", act.title));
        setActivities((prev) => [
          {
            ...res.activity!,
            startDate: new Date(res.activity!.startDate),
            endDate: res.activity!.endDate ? new Date(res.activity!.endDate) : null,
            createdAt: new Date(res.activity!.createdAt),
            updatedAt: new Date(res.activity!.updatedAt),
          },
          ...prev,
        ]);
      } else {
        toast.error(res.error || t.admin.activities.toastDuplicateFailed);
      }
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const targetTitle = deleteTarget.title;

    startTransition(async () => {
      const res = await deleteActivityAction(targetId);
      if (res.success) {
        toast.success(t.admin.activities.toastDeleted.replace("{title}", targetTitle));
        setActivities((prev) => prev.filter((item) => item.id !== targetId));
      } else {
        toast.error(res.error || t.admin.activities.toastDeleteFailed);
      }
      setDeleteTarget(null);
    });
  };

  const handleReorder = (fromId: number, toId: number) => {
    const list = [...activities];
    const fromIdx = list.findIndex((i) => i.id === fromId);
    const toIdx = list.findIndex((i) => i.id === toId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

    const previousList = activities;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);

    const reordered = list.map((item, idx) => ({ ...item, order: idx }));
    setActivities(reordered);

    startTransition(async () => {
      const res = await reorderActivitiesAction(reordered.map((item) => item.id));
      if (res.success) {
        toast.success(t.admin.activities.toastReordered);
      } else {
        toast.error(res.error || t.admin.activities.toastReorderFailed);
        setActivities(previousList);
      }
    });
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    selectedType !== "ALL" ||
    statusFilter !== "ALL";

  const handleResetFilters = () => {
    setSearch("");
    setSelectedType("ALL");
    setStatusFilter("ALL");
    setSortBy("DATE_DESC");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Page Header (Clean header without redundant top-right create button) */}
      <AdminPageHeader
        category={t.admin.activities.category}
        title={t.admin.activities.pageTitle}
        subtitle={t.admin.activities.pageSubtitle}
        actions={
          <div className="flex items-center gap-2">
            <a
              href="/experience"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>{t.admin.activities.viewPublic}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
            <Link
              href="/admin/activities/create"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] dark:from-[#6b081e] dark:via-[#800020] dark:to-[#8e0f28] hover:brightness-110 shadow-md shadow-[#800020]/20 border border-[#a51d35]/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{t.admin.activities.addActivity}</span>
            </Link>
          </div>
        }
      />

      {/* 2. Stats Cards */}
      <ActivityStatsCards activities={activities} />

      {/* 3, 4, 5. Main Activities Display & Toolbar */}
      {viewMode === "table" ? (
        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col">
          <ActivityFilterToolbar
            search={search}
            onSearchChange={setSearch}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            filteredCount={filteredActivities.length}
            totalCount={activities.length}
            activities={activities}
            integrated={true}
          />
          <div className="min-h-[340px] flex-1">
            {filteredActivities.length === 0 ? (
              <div className="p-8">
                <AdminEmptyState
                  icon={<Users2 className="w-6 h-6 text-[#800020] dark:text-[#ffb2b6]" />}
                  title={
                    hasActiveFilters
                      ? t.admin.activities.emptyFilteredTitle
                      : t.admin.activities.emptyInitialTitle
                  }
                  description={
                    hasActiveFilters
                      ? t.admin.activities.emptyFilteredDesc
                      : t.admin.activities.emptyInitialDesc
                  }
                  action={
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={hasActiveFilters ? handleResetFilters : handleOpenAdd}
                    >
                      {hasActiveFilters ? t.admin.activities.resetFilters : t.admin.activities.createFirstActivity}
                    </Button>
                  }
                />
              </div>
            ) : (
              <ActivityTableView
                activities={paginatedActivities}
                onPreview={handleOpenPreview}
                onEdit={handleOpenEdit}
                onDuplicate={handleDuplicate}
                onDelete={(act) => setDeleteTarget(act)}
                onToggleCurrent={handleToggleCurrent}
                onToggleFeatured={handleToggleFeatured}
                onAddWithCategory={handleOpenAddWithCategory}
                onReorder={sortBy === "ORDER_ASC" ? handleReorder : undefined}
                integrated={true}
              />
            )}
          </div>
          {filteredActivities.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredActivities.length}
              pageSize={pageSize}
              pageSizeOptions={[10, 20, 30, 50]}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              integrated={true}
            />
          )}
        </div>
      ) : (
        <>
          <ActivityFilterToolbar
            search={search}
            onSearchChange={setSearch}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            filteredCount={filteredActivities.length}
            totalCount={activities.length}
            activities={activities}
          />
          <div className="min-h-[340px] transition-opacity duration-150">
            {filteredActivities.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-6">
                <AdminEmptyState
                  icon={<Users2 className="w-6 h-6 text-[#800020] dark:text-[#ffb2b6]" />}
                  title={
                    hasActiveFilters
                      ? t.admin.activities.emptyFilteredTitle
                      : t.admin.activities.emptyInitialTitle
                  }
                  description={
                    hasActiveFilters
                      ? t.admin.activities.emptyFilteredDesc
                      : t.admin.activities.emptyInitialDesc
                  }
                  action={
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={hasActiveFilters ? handleResetFilters : handleOpenAdd}
                    >
                      {hasActiveFilters ? t.admin.activities.resetFilters : t.admin.activities.createFirstActivity}
                    </Button>
                  }
                />
              </div>
            ) : (
              <ActivityTimelineView
                activities={paginatedActivities}
                onPreview={handleOpenPreview}
                onEdit={handleOpenEdit}
                onDuplicate={handleDuplicate}
                onDelete={(act) => setDeleteTarget(act)}
                onToggleCurrent={handleToggleCurrent}
                onToggleFeatured={handleToggleFeatured}
                onAddWithCategory={handleOpenAddWithCategory}
              />
            )}
          </div>
          {filteredActivities.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredActivities.length}
              pageSize={pageSize}
              pageSizeOptions={[10, 20, 30, 50]}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          )}
        </>
      )}

      {/* 6. Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={t.admin.activities.deleteConfirmTitle}
        description={t.admin.activities.deleteConfirmDesc
          .replace("{title}", deleteTarget?.title || "")
          .replace("{organization}", deleteTarget?.organization || "")}
        confirmText={t.admin.activities.deleteConfirmBtn}
        cancelText={t.admin.activities.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* 7. Floating Action Button (FAB) for Quick Creation & Scroll-to-Top */}
      <AdminFloatingActionButton
        href="/admin/activities/create"
        label={t.admin.activities.addActivity}
        icon={<Plus className="w-5 h-5" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default ActivitiesClient;

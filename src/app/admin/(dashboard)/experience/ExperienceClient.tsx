"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ExternalLink, BriefcaseBusiness, Sliders, Trash2, CheckCircle2, Clock } from "lucide-react";
import { Button, toast, Pagination } from "@/components/ui";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminFloatingActionButton,
  AdminFloatingBar,
} from "@/components/admin";
import { PageHeaderItem } from "@/lib/page-headers-types";
import {
  saveExperienceAction,
  deleteExperienceAction,
  toggleExperienceCurrentAction,
  duplicateExperienceAction,
  reorderExperiencesAction,
  bulkDeleteExperiencesAction,
  bulkToggleExperienceCurrentAction,
  ExperienceHeaderData,
} from "./actions";
import { useDebounce } from "@/hooks/useDebounce";
import dynamic from "next/dynamic";

const PageHeaderModal = dynamic(
  () => import("@/components/admin/PageHeaderModal").then((m) => m.PageHeaderModal),
  { ssr: false }
);
import { ExperienceStatsCards } from "./components/ExperienceStatsCards";
import { ExperienceTimelineView } from "./components/ExperienceTimelineView";
import { ExperienceTableView } from "./components/ExperienceTableView";
import {
  ExperienceFilterToolbar,
  getExperienceStatusOptions,
  getExperienceSortOptions,
  ExperienceTypeFilter,
} from "./components/ExperienceFilterToolbar";
import { useLanguage } from "@/context/LanguageContext";

const ConfirmDialog = dynamic(
  () => import("@/components/ui/ConfirmDialog").then((m) => m.ConfirmDialog),
  { ssr: false }
);

export interface ExperienceItem {
  id: number;
  type: "WORK" | "EDUCATION" | "ORGANIZATION";
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE" | null;
  position: string;
  institution: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  description: string | null;
  order?: number;
}

export function ExperienceClient({
  initialExperiences,
  initialPageHeader,
  initialHeader = {},
}: {
  initialExperiences: ExperienceItem[];
  initialPageHeader?: PageHeaderItem;
  initialHeader?: ExperienceHeaderData;
}) {
  const { t, language } = useLanguage();
  const [experiences, setExperiences] = useState<ExperienceItem[]>(initialExperiences);
  const [pageHeader, setPageHeader] = useState<PageHeaderItem>(
    initialPageHeader || { pageKey: "experience" }
  );
  const [headerModalOpen, setHeaderModalOpen] = useState(false);
  const router = useRouter();

  const statusOptions = useMemo(() => getExperienceStatusOptions(t), [t]);
  const sortOptions = useMemo(() => getExperienceSortOptions(t), [t]);

  // Sync state if initialExperiences changes
  React.useEffect(() => {
    setExperiences(initialExperiences);
  }, [initialExperiences]);

  React.useEffect(() => {
    if (initialPageHeader) {
      setPageHeader(initialPageHeader);
    }
  }, [initialPageHeader]);

  // Filtering & Sorting State
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [activeTypeTab, setActiveTypeTab] = useState<ExperienceTypeFilter>("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [sortBy, setSortBy] = useState("ORDER_ASC");
  const [viewMode, setViewMode] = useState<"timeline" | "table">("timeline");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal & Selection states
  const [deleteTarget, setDeleteTarget] = useState<ExperienceItem | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  const [isPending, startTransition] = useTransition();

  // Reset page and selection when filters change
  React.useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [debouncedSearch, activeTypeTab, filterStatus, sortBy]);

  // Filtered & Sorted Experiences
  const filteredExperiences = useMemo(() => {
    return experiences
      .filter((item) => {
        // Type Tab
        if (activeTypeTab !== "ALL" && item.type !== activeTypeTab) return false;

        // Status
        if (filterStatus === "CURRENT" && !item.isCurrent) return false;
        if (filterStatus === "PAST" && item.isCurrent) return false;

        // Search
        if (!debouncedSearch) return true;
        const q = debouncedSearch.toLowerCase();
        return (
          item.position.toLowerCase().includes(q) ||
          item.institution.toLowerCase().includes(q) ||
          (item.location && item.location.toLowerCase().includes(q)) ||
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
        if (sortBy === "POSITION_ASC") {
          return a.position.localeCompare(b.position);
        }
        if (sortBy === "INSTITUTION_ASC") {
          return a.institution.localeCompare(b.institution);
        }
        return 0;
      });
  }, [experiences, debouncedSearch, activeTypeTab, filterStatus, sortBy]);

  const paginatedExperiences = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredExperiences.slice(start, start + pageSize);
  }, [filteredExperiences, currentPage, pageSize]);

  // Bulk Selection State Check
  const isAllSelectedOnPage = useMemo(() => {
    return (
      paginatedExperiences.length > 0 &&
      paginatedExperiences.every((item) => selectedIds.includes(item.id))
    );
  }, [paginatedExperiences, selectedIds]);

  const handleSelectRow = (id: number, selected: boolean) => {
    setSelectedIds((prev) =>
      selected ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      const pageIds = paginatedExperiences.map((item) => item.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      const pageIds = new Set(paginatedExperiences.map((item) => item.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    }
  };

  // Action handlers
  const handleOpenAdd = () => {
    router.push("/admin/experience/create");
  };

  const handleOpenEdit = (exp: ExperienceItem) => {
    router.push(`/admin/experience/${exp.id}/edit`);
  };

  const handleOpenPreview = (exp: ExperienceItem) => {
    router.push(`/admin/experience/${exp.id}`);
  };

  const handleToggleCurrent = async (exp: ExperienceItem) => {
    const nextStatus = !exp.isCurrent;

    // Optimistic UI update
    setExperiences((prev) =>
      prev.map((item) =>
        item.id === exp.id
          ? { ...item, isCurrent: nextStatus, endDate: nextStatus ? null : item.endDate }
          : item
      )
    );

    const res = await toggleExperienceCurrentAction(exp.id, nextStatus);
    if (res.success) {
      toast.success(
        nextStatus
          ? t.admin.experience.toastStatusActive.replace("{title}", exp.position)
          : t.admin.experience.toastStatusCompleted.replace("{title}", exp.position)
      );
    } else {
      // Revert optimistic update
      setExperiences((prev) =>
        prev.map((item) => (item.id === exp.id ? exp : item))
      );
      toast.error(res.error || t.admin.experience.toastStatusFailed);
    }
  };

  const handleDuplicate = (exp: ExperienceItem) => {
    startTransition(async () => {
      const res = await duplicateExperienceAction(exp.id);
      if (res.success && res.experience) {
        toast.success(t.admin.experience.toastDuplicated.replace("{title}", exp.position));
        setExperiences((prev) => [res.experience!, ...prev]);
      } else {
        toast.error(res.error || t.admin.experience.toastDuplicateFailed);
      }
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const targetTitle = `${deleteTarget.position} di ${deleteTarget.institution}`;

    startTransition(async () => {
      const res = await deleteExperienceAction(targetId);
      if (res.success) {
        toast.success(t.admin.experience.toastDeleted.replace("{title}", targetTitle));
        setExperiences((prev) => prev.filter((item) => item.id !== targetId));
        setSelectedIds((prev) => prev.filter((id) => id !== targetId));
      } else {
        toast.error(res.error || t.admin.experience.toastDeleteFailed);
      }
      setDeleteTarget(null);
    });
  };

  // Bulk Actions
  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;

    startTransition(async () => {
      const res = await bulkDeleteExperiencesAction(selectedIds);
      if (res.success) {
        toast.success(
          t.admin.experience.toastBulkDeleteSuccess.replace("{count}", String(count))
        );
        setExperiences((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
        setSelectedIds([]);
        setBulkDeleteDialogOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || t.admin.experience.toastBulkDeleteFailed);
      }
    });
  };

  const handleBulkToggleCurrent = (isCurrent: boolean) => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;

    startTransition(async () => {
      const res = await bulkToggleExperienceCurrentAction(selectedIds, isCurrent);
      if (res.success) {
        toast.success(
          t.admin.experience.toastBulkStatusSuccess.replace("{count}", String(count))
        );
        setExperiences((prev) =>
          prev.map((item) =>
            selectedIds.includes(item.id)
              ? { ...item, isCurrent, endDate: isCurrent ? null : new Date() }
              : item
          )
        );
        setSelectedIds([]);
        router.refresh();
      } else {
        toast.error(res.error || t.admin.experience.toastStatusFailed);
      }
    });
  };

  const handleReorder = (fromId: number, toId: number) => {
    const list = [...experiences];
    const fromIdx = list.findIndex((i) => i.id === fromId);
    const toIdx = list.findIndex((i) => i.id === toId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

    const previousList = experiences;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);

    const reordered = list.map((item, idx) => ({ ...item, order: idx }));
    setExperiences(reordered);

    startTransition(async () => {
      const res = await reorderExperiencesAction(reordered.map((item) => item.id));
      if (res.success) {
        toast.success(t.admin.experience.toastReordered);
      } else {
        toast.error(res.error || t.admin.experience.toastReorderFailed);
        setExperiences(previousList);
      }
    });
  };

  const hasActiveFilters =
    search.trim() !== "" || activeTypeTab !== "ALL" || filterStatus !== "ALL";

  const handleResetFilters = () => {
    setSearch("");
    setActiveTypeTab("ALL");
    setFilterStatus("ALL");
    setSortBy("DATE_DESC");
    setSelectedIds([]);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Page Header */}
      <AdminPageHeader
        category={t.admin.experience.category}
        badgeText={t.admin.experience.badge}
        title={t.admin.experience.pageTitle}
        subtitle={t.admin.experience.pageSubtitle}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setHeaderModalOpen(true)}
              leftIcon={<Sliders className="w-3.5 h-3.5 text-zinc-500" />}
            >
              <span>{language === "id" ? "Header Halaman" : "Page Header"}</span>
            </Button>

            <a
              href="/experience"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>{t.admin.experience.viewPublic}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>

            <Link href="/admin/experience/create">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4 shrink-0" />}
              >
                <span>{t.admin.experience.addExperience}</span>
              </Button>
            </Link>
          </div>
        }
      />

      {/* Compact Page Header Customization Bar */}
      <div className="rounded-xl border border-zinc-200/80 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#141416] p-3 text-xs shadow-2xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 truncate">
            <span className="p-1 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              <Sliders className="w-3.5 h-3.5" />
            </span>
            <div className="truncate">
              <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-sans">
                {language === "id" ? "Header Publik /experience:" : "Public /experience Header:"}
              </span>{" "}
              <span className="text-zinc-500 dark:text-zinc-400 font-geist">
                {pageHeader?.headingId || pageHeader?.heading || (language === "id" ? "Riwayat Pengalaman & Karir" : "Experience & Career History")}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setHeaderModalOpen(true)}
            className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer px-2 py-1 shrink-0 font-geist"
          >
            {language === "id" ? "Sesuaikan" : "Customize"}
          </button>
        </div>
      </div>

      {/* 2. Interactive KPI Overview Cards */}
      <ExperienceStatsCards
        experiences={experiences}
        activeFilter={activeTypeTab}
        onFilterChange={setActiveTypeTab}
      />

      {/* 3, 4, 5. Main Experience Display & Toolbar */}
      {viewMode === "table" ? (
        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col">
          <ExperienceFilterToolbar
            search={search}
            onSearchChange={setSearch}
            filterStatus={filterStatus}
            onFilterStatusChange={setFilterStatus}
            statusFilterOptions={statusOptions}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            sortOptions={sortOptions}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            activeTypeTab={activeTypeTab}
            onActiveTypeTabChange={setActiveTypeTab}
            experiences={experiences}
            filteredCount={filteredExperiences.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            integrated={true}
            selectedCount={selectedIds.length}
            onSelectAll={handleSelectAll}
            isAllSelected={isAllSelectedOnPage}
          />
          <div className="min-h-[340px] flex-1">
            {filteredExperiences.length === 0 ? (
              <div className="p-8">
                <AdminEmptyState
                  icon={<BriefcaseBusiness className="w-8 h-8 text-zinc-400" />}
                  title={t.admin.experience.emptyTitle}
                  description={t.admin.experience.emptyDesc}
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                        {t.admin.experience.resetFilters}
                      </Button>
                    ) : (
                      <Link href="/admin/experience/create">
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Plus className="w-4 h-4" />}
                        >
                          {t.admin.experience.createFirstExperience}
                        </Button>
                      </Link>
                    )
                  }
                />
              </div>
            ) : (
              <ExperienceTableView
                experiences={paginatedExperiences}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                onEdit={handleOpenEdit}
                onDelete={(exp) => setDeleteTarget(exp)}
                onPreview={handleOpenPreview}
                onDuplicate={handleDuplicate}
                onToggleCurrent={handleToggleCurrent}
                onReorder={handleReorder}
                isPending={isPending}
              />
            )}
          </div>
          {filteredExperiences.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredExperiences.length}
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
          <ExperienceFilterToolbar
            search={search}
            onSearchChange={setSearch}
            filterStatus={filterStatus}
            onFilterStatusChange={setFilterStatus}
            statusFilterOptions={statusOptions}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            sortOptions={sortOptions}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            activeTypeTab={activeTypeTab}
            onActiveTypeTabChange={setActiveTypeTab}
            experiences={experiences}
            filteredCount={filteredExperiences.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            selectedCount={selectedIds.length}
            onSelectAll={handleSelectAll}
            isAllSelected={isAllSelectedOnPage}
          />
          <div className="min-h-[340px] transition-opacity duration-150">
            {filteredExperiences.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-6">
                <AdminEmptyState
                  icon={<BriefcaseBusiness className="w-8 h-8 text-zinc-400" />}
                  title={t.admin.experience.emptyTitle}
                  description={t.admin.experience.emptyDesc}
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                        {t.admin.experience.resetFilters}
                      </Button>
                    ) : (
                      <Link href="/admin/experience/create">
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Plus className="w-4 h-4" />}
                        >
                          {t.admin.experience.createFirstExperience}
                        </Button>
                      </Link>
                    )
                  }
                />
              </div>
            ) : (
              <ExperienceTimelineView
                experiences={paginatedExperiences}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onEdit={handleOpenEdit}
                onDelete={(exp) => setDeleteTarget(exp)}
                onPreview={handleOpenPreview}
                onDuplicate={handleDuplicate}
                onToggleCurrent={handleToggleCurrent}
                isPending={isPending}
              />
            )}
          </div>
          {filteredExperiences.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredExperiences.length}
              pageSize={pageSize}
              pageSizeOptions={[5, 10, 20, 30]}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          )}
        </>
      )}

      {/* 6. Reusable Confirm Delete Dialog (Single) */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={t.admin.experience.deleteConfirmTitle}
        description={t.admin.experience.deleteConfirmDesc.replace(
          "{title}",
          `${deleteTarget?.position} - ${deleteTarget?.institution}`
        )}
        confirmText={t.admin.experience.deleteBtn}
        cancelText={t.admin.experience.cancelBtn}
      />

      {/* 7. Bulk Action Floating Bar */}
      {selectedIds.length > 0 && (
        <AdminFloatingBar
          show={true}
          status="changed"
          message={t.admin.experience.bulkSelectedCount.replace("{count}", String(selectedIds.length))}
          description={t.admin.experience.bulkSelectedDesc}
          saveLabel={t.admin.experience.bulkDeleteBtn.replace("{count}", String(selectedIds.length))}
          saveIcon={<Trash2 className="w-4 h-4" />}
          onSave={() => setBulkDeleteDialogOpen(true)}
          isLoading={isPending}
          onCancel={() => setSelectedIds([])}
          cancelLabel={t.admin.experience.deselectAll}
          enableKeyboardShortcut={false}
          extraActions={
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleBulkToggleCurrent(true)}
                disabled={isPending}
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              >
                {t.admin.experience.bulkStatusActiveBtn}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleBulkToggleCurrent(false)}
                disabled={isPending}
                leftIcon={<Clock className="w-3.5 h-3.5 text-zinc-400" />}
              >
                {t.admin.experience.bulkStatusCompletedBtn}
              </Button>
            </div>
          }
        />
      )}

      {/* 8. Confirm Bulk Delete Dialog */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={t.admin.experience.bulkDeleteDialogTitle.replace("{count}", String(selectedIds.length))}
        description={
          <span>
            {t.admin.experience.bulkDeleteDialogDesc.replace("{count}", String(selectedIds.length))}
          </span>
        }
        confirmText={t.admin.experience.bulkDeleteConfirmBtn.replace("{count}", String(selectedIds.length))}
        cancelText={t.admin.experience.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* 9. Experience Public Header Config Modal (Lazy-Loaded) */}
      {headerModalOpen && (
        <PageHeaderModal
          isOpen={headerModalOpen}
          onClose={() => setHeaderModalOpen(false)}
          pageKey="experience"
          pageTitle="Linimasa & Pengalaman (/experience)"
          initialHeader={pageHeader}
          onSuccess={(updated) => setPageHeader(updated)}
        />
      )}

      {/* Floating Action Button (FAB) for Quick Creation & Scroll-to-Top */}
      <AdminFloatingActionButton
        href="/admin/experience/create"
        label={t.admin.experience.addExperience}
        icon={<Plus className="w-5 h-5" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default ExperienceClient;

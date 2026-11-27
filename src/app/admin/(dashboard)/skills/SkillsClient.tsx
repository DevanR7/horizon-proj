"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ExternalLink, Layers3, Trash2, Star } from "lucide-react";
import { Button, toast, SelectOption, Pagination } from "@/components/ui";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminFloatingActionButton,
  AdminFloatingBar,
} from "@/components/admin";
import {
  deleteSkillAction,
  duplicateSkillAction,
  toggleSkillFeaturedAction,
  reorderSkillsAction,
  bulkDeleteSkillsAction,
  bulkToggleSkillFeaturedAction,
} from "./actions";
import dynamic from "next/dynamic";
import { useLanguage } from "@/context/LanguageContext";
import { SkillsStatsCards } from "./components/SkillsStatsCards";
import { SkillsCardView, SkillItem } from "./components/SkillsCardView";
import { SkillsTableView } from "./components/SkillsTableView";
import {
  SkillsFilterToolbar,
  SKILL_SORT_OPTIONS,
} from "./components/SkillsFilterToolbar";

const ConfirmDialog = dynamic(
  () => import("@/components/ui/ConfirmDialog").then((m) => m.ConfirmDialog),
  { ssr: false }
);

export type { SkillItem };

export function SkillsClient({ initialSkills }: { initialSkills: SkillItem[] }) {
  const router = useRouter();
  const { t } = useLanguage();
  const sDict = t.admin.skills;
  const [skills, setSkills] = useState<SkillItem[]>(initialSkills);

  // Sync state if initialSkills changes
  React.useEffect(() => {
    setSkills(initialSkills);
  }, [initialSkills]);

  // Filtering & Sorting State
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState("ORDER_ASC");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  // Modal states
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);
  const [isPending, startTransition] = useTransition();

  // Reset page and selection when filters change
  React.useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [search, selectedCategory, sortBy]);

  // Dynamic Category Options
  const categoryOptions: SelectOption[] = useMemo(() => {
    const catsSet = new Set<string>();
    skills.forEach((s) => {
      if (s.category && s.category.trim()) {
        catsSet.add(s.category.trim());
      }
    });

    const opts: SelectOption[] = [
      { value: "ALL", label: sDict.categoryAll },
    ];

    Array.from(catsSet)
      .sort()
      .forEach((cat) => {
        opts.push({ value: cat, label: cat });
      });

    return opts;
  }, [skills, sDict.categoryAll]);

  // Filtered and Sorted Skills
  const filteredSkills = useMemo(() => {
    return skills
      .filter((s) => {
        // Category
        if (selectedCategory !== "ALL") {
          if (
            !s.category ||
            s.category.toLowerCase() !== selectedCategory.toLowerCase()
          ) {
            return false;
          }
        }

        // Search
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          (s.category && s.category.toLowerCase().includes(q)) ||
          (s.iconName && s.iconName.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "ORDER_ASC":
            return a.order - b.order;
          case "NAME_ASC":
            return a.name.localeCompare(b.name);
          case "NAME_DESC":
            return b.name.localeCompare(a.name);
          default:
            return 0;
        }
      });
  }, [skills, search, selectedCategory, sortBy]);

  const paginatedSkills = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSkills.slice(start, start + pageSize);
  }, [filteredSkills, currentPage, pageSize]);

  // Bulk Selection Calculations & Handlers
  const currentPageIds = useMemo(
    () => paginatedSkills.map((s) => s.id),
    [paginatedSkills]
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
      const res = await bulkDeleteSkillsAction(selectedIds);
      if (res.success) {
        toast.success(
          sDict.toastBulkDeleteSuccess.replace("{count}", String(selectedIds.length))
        );
        setSkills((prev) => prev.filter((s) => !selectedIds.includes(s.id)));
        setSelectedIds([]);
      } else {
        toast.error(res.error || sDict.toastBulkDeleteFailed);
      }
      setBulkDeleteDialogOpen(false);
    });
  };

  const handleBulkToggleFeatured = (isFeatured: boolean) => {
    if (selectedIds.length === 0) return;
    const targetIds = [...selectedIds];
    setSkills((prev) =>
      prev.map((s) => (targetIds.includes(s.id) ? { ...s, isFeatured } : s))
    );

    startTransition(async () => {
      const res = await bulkToggleSkillFeaturedAction(targetIds, isFeatured);
      if (res.success) {
        toast.success(
          sDict.toastBulkFeaturedSuccess.replace("{count}", String(targetIds.length))
        );
        setSelectedIds([]);
      } else {
        setSkills(initialSkills);
        toast.error(res.error || sDict.toastFeaturedFailed);
      }
    });
  };

  // Actions
  const handleOpenAdd = () => {
    router.push("/admin/skills/create");
  };

  const handleOpenEdit = (skill: SkillItem) => {
    router.push(`/admin/skills/${skill.id}/edit`);
  };

  const handleOpenPreview = (skill: SkillItem) => {
    router.push(`/admin/skills/${skill.id}`);
  };

  const handleToggleFeatured = async (skill: SkillItem) => {
    const nextStatus = !skill.isFeatured;
    setSkills((prev) =>
      prev.map((s) => (s.id === skill.id ? { ...s, isFeatured: nextStatus } : s))
    );

    const res = await toggleSkillFeaturedAction(skill.id, nextStatus);
    if (res.success) {
      toast.success(
        nextStatus
          ? sDict.toastFeaturedOn.replace("{name}", skill.name)
          : sDict.toastFeaturedOff.replace("{name}", skill.name)
      );
    } else {
      // Revert optimistic update
      setSkills((prev) =>
        prev.map((s) => (s.id === skill.id ? skill : s))
      );
      toast.error(res.error || sDict.toastFeaturedFailed);
    }
  };

  const handleDuplicate = (skill: SkillItem) => {
    startTransition(async () => {
      const res = await duplicateSkillAction(skill.id);
      if (res.success && res.skill) {
        toast.success(sDict.toastDuplicated.replace("{name}", skill.name));
        setSkills((prev) => [res.skill!, ...prev]);
      } else {
        toast.error(res.error || sDict.toastDuplicateFailed);
      }
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const targetName = deleteTarget.name;

    startTransition(async () => {
      const res = await deleteSkillAction(targetId);
      if (res.success) {
        toast.success(sDict.toastDeleted.replace("{name}", targetName));
        setSkills((prev) => prev.filter((s) => s.id !== targetId));
      } else {
        toast.error(res.error || sDict.toastDeleteFailed);
      }
      setDeleteTarget(null);
    });
  };

  const handleReorder = (fromId: number, toId: number) => {
    const list = [...skills];
    const fromIndex = list.findIndex((item) => item.id === fromId);
    const toIndex = list.findIndex((item) => item.id === toId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);

    const reordered = list.map((item, idx) => ({ ...item, order: idx }));
    setSkills(reordered);

    startTransition(async () => {
      const res = await reorderSkillsAction(reordered.map((item) => item.id));
      if (res.success) {
        toast.success(sDict.toastReordered);
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastReorderFailed);
        setSkills(skills);
      }
    });
  };

  const hasActiveFilters = search.trim() !== "" || selectedCategory !== "ALL";

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("ALL");
    setSortBy("ORDER_ASC");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Page Header */}
      <AdminPageHeader
        category={sDict.category}
        badgeText={sDict.badgeText}
        title={sDict.pageTitle}
        subtitle={sDict.pageSubtitle}
        actions={
          <div className="flex items-center gap-2">
            <a
              href="/about"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>{t.admin.projects?.viewPublic || "Lihat Publik"}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
            <Link href="/admin/skills/create">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4 shrink-0" />}
              >
                <span>{sDict.addSkill}</span>
              </Button>
            </Link>
          </div>
        }
      />

      {/* 2. Interactive KPI Overview Cards */}
      <SkillsStatsCards
        skills={skills}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* 3, 4, 5. Main Skills Display & Toolbar */}
      {viewMode === "table" ? (
        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col">
          <SkillsFilterToolbar
            search={search}
            onSearchChange={setSearch}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            categoryOptions={categoryOptions}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filteredCount={filteredSkills.length}
            totalCount={skills.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            selectedCount={selectedIds.length}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
            integrated={true}
          />
          <div className="min-h-[340px] flex-1">
            {filteredSkills.length === 0 ? (
              <div className="p-8">
                <AdminEmptyState
                  icon={<Layers3 className="w-8 h-8 text-zinc-400" />}
                  title={sDict.emptyTitle}
                  description={sDict.emptyDesc}
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                        {sDict.resetFilters}
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleOpenAdd}
                        leftIcon={<Plus className="w-4 h-4" />}
                      >
                        {sDict.createFirstSkill}
                      </Button>
                    )
                  }
                />
              </div>
            ) : (
              <SkillsTableView
                skills={paginatedSkills}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                onPreview={handleOpenPreview}
                onEdit={handleOpenEdit}
                onDelete={(s) => setDeleteTarget(s)}
                onDuplicate={handleDuplicate}
                onToggleFeatured={handleToggleFeatured}
                onReorder={sortBy === "ORDER_ASC" ? handleReorder : undefined}
                isPending={isPending}
              />
            )}
          </div>
          {filteredSkills.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredSkills.length}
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
          <SkillsFilterToolbar
            search={search}
            onSearchChange={setSearch}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            categoryOptions={categoryOptions}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filteredCount={filteredSkills.length}
            totalCount={skills.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            selectedCount={selectedIds.length}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
          />
          <div className="min-h-[340px] transition-opacity duration-150">
            {filteredSkills.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-6">
                <AdminEmptyState
                  icon={<Layers3 className="w-8 h-8 text-zinc-400" />}
                  title={sDict.emptyTitle}
                  description={sDict.emptyDesc}
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                        {sDict.resetFilters}
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleOpenAdd}
                        leftIcon={<Plus className="w-4 h-4" />}
                      >
                        {sDict.createFirstSkill}
                      </Button>
                    )
                  }
                />
              </div>
            ) : (
              <SkillsCardView
                skills={paginatedSkills}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onPreview={handleOpenPreview}
                onEdit={handleOpenEdit}
                onDelete={(s) => setDeleteTarget(s)}
                onDuplicate={handleDuplicate}
                onToggleFeatured={handleToggleFeatured}
                isPending={isPending}
              />
            )}
          </div>
          {filteredSkills.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredSkills.length}
              pageSize={pageSize}
              pageSizeOptions={[10, 20, 30, 50]}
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
        title={sDict.deleteConfirmTitle}
        description={
          <>
            {sDict.deleteConfirmDesc.replace("{name}", deleteTarget?.name || "")}
          </>
        }
        confirmText={sDict.deleteConfirmBtn}
        cancelText={sDict.cancelBtn}
      />

      {/* 7. Reusable Confirm Delete Dialog (Bulk) */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={sDict.bulkDeleteDialogTitle.replace("{count}", String(selectedIds.length))}
        description={
          <>
            {sDict.bulkDeleteDialogDesc.replace("{count}", String(selectedIds.length))}
          </>
        }
        confirmText={sDict.bulkDeleteConfirmBtn}
        cancelText={sDict.cancelBtn}
        isLoading={isPending}
        variant="danger"
      />

      {/* 8. Floating Action Bar for Bulk Selection */}
      {selectedIds.length > 0 && (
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
          extraActions={
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleBulkToggleFeatured(true)}
                disabled={isPending}
                leftIcon={<Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
              >
                {sDict.bulkFeaturedOnBtn}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleBulkToggleFeatured(false)}
                disabled={isPending}
                leftIcon={<Star className="w-3.5 h-3.5 text-zinc-400" />}
              >
                {sDict.bulkFeaturedOffBtn}
              </Button>
            </div>
          }
        />
      )}

      {/* 9. Floating Action Button (FAB) for Quick Creation & Scroll-to-Top */}
      <AdminFloatingActionButton
        href="/admin/skills/create"
        label={sDict.addSkill}
        icon={<Plus className="w-5 h-5" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default SkillsClient;

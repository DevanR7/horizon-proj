"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ExternalLink, Layers3 } from "lucide-react";
import { Button, toast, SelectOption, Pagination } from "@/components/ui";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminFloatingActionButton,
} from "@/components/admin";
import {
  deleteSkillAction,
  duplicateSkillAction,
  toggleSkillFeaturedAction,
  reorderSkillsAction,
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

  // Modal states
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);
  const [isPending, startTransition] = useTransition();

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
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
            <Link
              href="/admin/skills/create"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] dark:from-[#6b081e] dark:via-[#800020] dark:to-[#8e0f28] hover:brightness-110 shadow-md shadow-[#800020]/20 border border-[#a51d35]/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{sDict.addSkill}</span>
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

      {/* 6. Reusable Confirm Delete Dialog */}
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

      {/* 7. Floating Action Button (FAB) for Quick Creation & Scroll-to-Top */}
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

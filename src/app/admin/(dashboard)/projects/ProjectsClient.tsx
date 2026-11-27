"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderKanban, Plus, ExternalLink, Trash2, Star, Sliders } from "lucide-react";
import { Button, toast, SelectOption, Pagination } from "@/components/ui";
import {
  AdminPageHeader,
  AdminEmptyState,
  PageHeaderCard,
  AdminFloatingActionButton,
  AdminFloatingBar,
} from "@/components/admin";
import { PageHeaderItem } from "@/lib/page-headers-types";
import {
  deleteProjectAction,
  toggleProjectFeaturedAction,
  duplicateProjectAction,
  reorderProjectsAction,
  bulkDeleteProjectsAction,
  bulkToggleProjectFeaturedAction,
} from "./actions";
import dynamic from "next/dynamic";
import { useDebounce } from "@/hooks/useDebounce";
import { ProjectStatsCards } from "./components/ProjectStatsCards";
import { ProjectCardView } from "./components/ProjectCardView";

const PageHeaderModal = dynamic(
  () => import("@/components/admin/PageHeaderModal").then((m) => m.PageHeaderModal),
  { ssr: false }
);
import { ProjectTableView } from "./components/ProjectTableView";
import {
  ProjectFilterToolbar,
  getProjectStatusFilterOptions,
  getProjectSortOptions,
} from "./components/ProjectFilterToolbar";
import { useLanguage, Trans } from "@/context/LanguageContext";

const ConfirmDialog = dynamic(
  () => import("@/components/ui/ConfirmDialog").then((m) => m.ConfirmDialog),
  { ssr: false }
);

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category?: string | null;
  metricHighlight?: string | null;
  shortDesc: string;
  fullDesc: string | null;
  demoUrl: string | null;
  repoUrl: string | null;
  videoUrl?: string | null;
  techStack: string;
  isFeatured: boolean;
  order?: number;
  images: { imageUrl: string }[];
  createdAt: Date;
}

export function ProjectsClient({
  initialProjects,
  initialPageHeader,
}: {
  initialProjects: ProjectItem[];
  initialPageHeader: PageHeaderItem;
}) {
  const { t, language } = useLanguage();
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [pageHeader, setPageHeader] = useState(initialPageHeader);
  const [headerModalOpen, setHeaderModalOpen] = useState(false);

  // Sync state if initialProjects props change from server revalidation
  React.useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

  const router = useRouter();

  const statusFilterOptions = useMemo(() => getProjectStatusFilterOptions(t), [t]);
  const sortOptions = useMemo(() => getProjectSortOptions(t), [t]);

  // Filtering & Sorting State
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState("FEATURED_FIRST");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Deletion target state
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  // Bulk Selection state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  const [isPending, startTransition] = useTransition();

  // Dynamic Category Options from existing projects
  const categoryOptions: SelectOption[] = useMemo(() => {
    const categoriesSet = new Set<string>();
    projects.forEach((p) => {
      if (p.category && p.category.trim()) {
        categoriesSet.add(p.category.trim().toUpperCase());
      }
    });

    const opts: SelectOption[] = [
      { value: "ALL", label: t.admin.projects.allCategories },
    ];

    Array.from(categoriesSet)
      .sort()
      .forEach((cat) => {
        opts.push({
          value: cat,
          label: cat,
        });
      });

    return opts;
  }, [projects, t]);

  // Filtered and Sorted Projects
  const filteredProjects = useMemo(() => {
    return projects
      .filter((p) => {
        // Status filter
        if (filterStatus === "FEATURED" && !p.isFeatured) return false;
        if (filterStatus === "REGULAR" && p.isFeatured) return false;
        if (filterStatus === "DEMO" && !p.demoUrl) return false;
        if (filterStatus === "REPO" && !p.repoUrl) return false;

        // Category filter
        if (filterCategory !== "ALL") {
          if (!p.category || p.category.trim().toUpperCase() !== filterCategory) {
            return false;
          }
        }

        // Search query
        if (!debouncedSearch) return true;
        const q = debouncedSearch.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          (p.category && p.category.toLowerCase().includes(q)) ||
          p.techStack.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "ORDER_ASC") {
          return (a.order ?? 0) - (b.order ?? 0);
        }
        if (sortBy === "FEATURED_FIRST") {
          if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === "LATEST") {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === "OLDEST") {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (sortBy === "TITLE_ASC") {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === "TITLE_DESC") {
          return b.title.localeCompare(a.title);
        }
        return 0;
      });
  }, [projects, debouncedSearch, filterStatus, filterCategory, sortBy]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Reset to page 1 and clear selection whenever filters change
  React.useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [debouncedSearch, filterStatus, filterCategory, sortBy]);

  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProjects.slice(start, start + pageSize);
  }, [filteredProjects, currentPage, pageSize]);

  // Bulk Selection State Check
  const isAllSelectedOnPage = useMemo(() => {
    return (
      paginatedProjects.length > 0 &&
      paginatedProjects.every((p) => selectedIds.includes(p.id))
    );
  }, [paginatedProjects, selectedIds]);

  const handleSelectRow = (id: number, selected: boolean) => {
    setSelectedIds((prev) =>
      selected ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      const pageIds = paginatedProjects.map((p) => p.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      const pageIds = new Set(paginatedProjects.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    }
  };

  // Page-based Navigation Handlers
  const handleOpenAdd = () => {
    router.push("/admin/projects/create");
  };

  const handleOpenEdit = (project: ProjectItem) => {
    router.push(`/admin/projects/${project.id}/edit`);
  };

  const handleOpenPreview = (project: ProjectItem) => {
    router.push(`/admin/projects/${project.id}`);
  };

  const handleToggleFeatured = async (project: ProjectItem) => {
    const nextStatus = !project.isFeatured;

    // Optimistic update
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, isFeatured: nextStatus } : p))
    );

    const res = await toggleProjectFeaturedAction(project.id, nextStatus);
    if (res.success) {
      toast.success(
        nextStatus
          ? t.admin.projects.toastFeaturedOn.replace("{title}", project.title)
          : t.admin.projects.toastFeaturedOff.replace("{title}", project.title)
      );
      router.refresh();
    } else {
      // Revert on error
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, isFeatured: !nextStatus } : p))
      );
      toast.error(res.error || t.admin.projects.toastFeaturedFailed);
    }
  };

  const handleDuplicate = (project: ProjectItem) => {
    startTransition(async () => {
      const res = await duplicateProjectAction(project.id);
      if (res.success && res.project) {
        toast.success(t.admin.projects.toastDuplicated.replace("{title}", project.title));
        setProjects((prev) => [
          {
            ...res.project,
            images: project.images || [],
          },
          ...prev,
        ]);
        router.refresh();
      } else {
        toast.error(res.error || t.admin.projects.toastDuplicateFailed);
      }
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const targetTitle = deleteTarget.title;

    startTransition(async () => {
      const res = await deleteProjectAction(targetId);
      if (res.success) {
        toast.success(t.admin.projects.toastDeleted.replace("{title}", targetTitle));
        setProjects((prev) => prev.filter((p) => p.id !== targetId));
        setSelectedIds((prev) => prev.filter((id) => id !== targetId));
        router.refresh();
      } else {
        toast.error(res.error || t.admin.projects.toastDeleteFailed);
      }
      setDeleteTarget(null);
    });
  };

  // Bulk Actions
  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;

    startTransition(async () => {
      const res = await bulkDeleteProjectsAction(selectedIds);
      if (res.success) {
        toast.success(
          t.admin.projects.toastBulkDeleteSuccess.replace("{count}", String(count))
        );
        setProjects((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
        setSelectedIds([]);
        setBulkDeleteDialogOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || t.admin.projects.toastBulkDeleteFailed);
      }
    });
  };

  const handleBulkToggleFeatured = (isFeatured: boolean) => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;

    startTransition(async () => {
      const res = await bulkToggleProjectFeaturedAction(selectedIds, isFeatured);
      if (res.success) {
        toast.success(
          t.admin.projects.toastBulkFeatureSuccess.replace("{count}", String(count))
        );
        setProjects((prev) =>
          prev.map((p) =>
            selectedIds.includes(p.id) ? { ...p, isFeatured } : p
          )
        );
        setSelectedIds([]);
        router.refresh();
      } else {
        toast.error(res.error || t.admin.projects.toastFeaturedFailed);
      }
    });
  };

  const handleReorder = (fromId: number, toId: number) => {
    const fromIndex = projects.findIndex((p) => p.id === fromId);
    const toIndex = projects.findIndex((p) => p.id === toId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

    const previousProjects = [...projects];
    const newProjects = [...projects];
    const [moved] = newProjects.splice(fromIndex, 1);
    newProjects.splice(toIndex, 0, moved);

    const reorderedWithUpdatedOrder = newProjects.map((item, idx) => ({
      ...item,
      order: idx,
    }));

    setProjects(reorderedWithUpdatedOrder);

    startTransition(async () => {
      try {
        const res = await reorderProjectsAction(reorderedWithUpdatedOrder.map((p) => p.id));
        if (res.success) {
          toast.success(t.admin.projects.toastReordered);
        } else {
          setProjects(previousProjects);
          toast.error(res.error || t.admin.projects.toastReorderFailed);
        }
      } catch (err: any) {
        setProjects(previousProjects);
        toast.error(err.message || t.admin.projects.toastReorderFailed);
      }
    });
  };

  const hasActiveFilters =
    search.trim() !== "" || filterStatus !== "ALL" || filterCategory !== "ALL";

  const handleResetFilters = () => {
    setSearch("");
    setFilterStatus("ALL");
    setFilterCategory("ALL");
    setSortBy("FEATURED_FIRST");
    setSelectedIds([]);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Page Header */}
      <AdminPageHeader
        title={t.admin.projects.pageTitle}
        subtitle={t.admin.projects.pageSubtitle}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setHeaderModalOpen(true)}
              leftIcon={<Sliders className="w-3.5 h-3.5" />}
              className="hidden md:inline-flex"
            >
              <span>{language === "id" ? "Header Halaman" : "Page Header"}</span>
            </Button>
            <a
              href="/projects"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>{t.admin.projects.viewPublic}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
            <Link
              href="/admin/projects/create"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] dark:from-[#6b081e] dark:via-[#800020] dark:to-[#8e0f28] hover:brightness-110 shadow-md shadow-[#800020]/20 border border-[#a51d35]/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{t.admin.projects.addProject}</span>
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
                {language === "id" ? "Header Publik /projects:" : "Public /projects Header:"}
              </span>{" "}
              <span className="text-zinc-500 dark:text-zinc-400 font-geist">
                {pageHeader?.headingId || pageHeader?.heading || "Katalog Proyek"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setHeaderModalOpen(true)}
            className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer px-2 py-1 shrink-0 font-geist"
          >
            {language === "id" ? "Edit Header →" : "Edit Header →"}
          </button>
        </div>
      </div>

      {/* 2. Interactive KPI Overview Cards */}
      <ProjectStatsCards
        projects={projects}
        filteredCount={filteredProjects.length}
        activeFilter={filterStatus}
        onFilterAll={() => setFilterStatus("ALL")}
        onFilterFeatured={() => setFilterStatus("FEATURED")}
        onFilterDemo={() => setFilterStatus("DEMO")}
        onFilterRepo={() => setFilterStatus("REPO")}
      />

      {/* 3, 4, 5. Main Projects Display & Toolbar */}
      {viewMode === "table" ? (
        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col">
          <ProjectFilterToolbar
            search={search}
            onSearchChange={setSearch}
            filterCategory={filterCategory}
            onFilterCategoryChange={setFilterCategory}
            categoryOptions={categoryOptions}
            filterStatus={filterStatus}
            onFilterStatusChange={setFilterStatus}
            statusFilterOptions={statusFilterOptions}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            sortOptions={sortOptions}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filteredCount={filteredProjects.length}
            totalCount={projects.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            integrated={true}
            selectedCount={selectedIds.length}
            onSelectAll={handleSelectAll}
            isAllSelected={isAllSelectedOnPage}
          />
          <div className="min-h-[340px] flex-1">
            {filteredProjects.length === 0 ? (
              <div className="p-8">
                <AdminEmptyState
                  icon={<FolderKanban className="w-8 h-8 text-zinc-400" />}
                  title={t.admin.projects.emptyTitle}
                  description={t.admin.projects.emptyDesc}
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                        <Trans>{t.admin.projects.resetFilters}</Trans>
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleOpenAdd}
                        leftIcon={<Plus className="w-4 h-4" />}
                      >
                        <Trans>{t.admin.projects.createFirstProject}</Trans>
                      </Button>
                    )
                  }
                />
              </div>
            ) : (
              <ProjectTableView
                projects={paginatedProjects}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                onEdit={handleOpenEdit}
                onDelete={(p) => setDeleteTarget(p)}
                onPreview={handleOpenPreview}
                onDuplicate={handleDuplicate}
                onToggleFeatured={handleToggleFeatured}
                onReorder={sortBy === "ORDER_ASC" ? handleReorder : undefined}
                isPending={isPending}
              />
            )}
          </div>
          {filteredProjects.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredProjects.length}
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
          <ProjectFilterToolbar
            search={search}
            onSearchChange={setSearch}
            filterCategory={filterCategory}
            onFilterCategoryChange={setFilterCategory}
            categoryOptions={categoryOptions}
            filterStatus={filterStatus}
            onFilterStatusChange={setFilterStatus}
            statusFilterOptions={statusFilterOptions}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            sortOptions={sortOptions}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filteredCount={filteredProjects.length}
            totalCount={projects.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            selectedCount={selectedIds.length}
            onSelectAll={handleSelectAll}
            isAllSelected={isAllSelectedOnPage}
          />
          <div className="min-h-[340px] transition-opacity duration-150">
            {filteredProjects.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-6">
                <AdminEmptyState
                  icon={<FolderKanban className="w-8 h-8 text-zinc-400" />}
                  title={t.admin.projects.emptyTitle}
                  description={t.admin.projects.emptyDesc}
                  action={
                    hasActiveFilters ? (
                      <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                        <Trans>{t.admin.projects.resetFilters}</Trans>
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleOpenAdd}
                        leftIcon={<Plus className="w-4 h-4" />}
                      >
                        <Trans>{t.admin.projects.createFirstProject}</Trans>
                      </Button>
                    )
                  }
                />
              </div>
            ) : (
              <ProjectCardView
                projects={paginatedProjects}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onEdit={handleOpenEdit}
                onDelete={(p) => setDeleteTarget(p)}
                onPreview={handleOpenPreview}
                onDuplicate={handleDuplicate}
                onToggleFeatured={handleToggleFeatured}
                isPending={isPending}
              />
            )}
          </div>
          {filteredProjects.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredProjects.length}
              pageSize={pageSize}
              pageSizeOptions={[10, 20, 30, 50]}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          )}
        </>
      )}

      {/* 8. Reusable Confirm Dialog for Deleting (Single) */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={t.admin.projects.deleteConfirmTitle}
        description={
          t.admin.projects.deleteConfirmDesc.replace("{title}", deleteTarget?.title || "")
        }
      />

      {/* 9. Bulk Action Floating Bar */}
      {selectedIds.length > 0 && (
        <AdminFloatingBar
          show={true}
          status="changed"
          message={t.admin.projects.bulkSelectedCount.replace("{count}", String(selectedIds.length))}
          description={t.admin.projects.bulkSelectedDesc}
          saveLabel={t.admin.projects.bulkDeleteBtn.replace("{count}", String(selectedIds.length))}
          saveIcon={<Trash2 className="w-4 h-4" />}
          onSave={() => setBulkDeleteDialogOpen(true)}
          isLoading={isPending}
          onCancel={() => setSelectedIds([])}
          cancelLabel={t.admin.projects.deselectAll}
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
                {t.admin.projects.bulkFeatureOnBtn}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleBulkToggleFeatured(false)}
                disabled={isPending}
                leftIcon={<Star className="w-3.5 h-3.5 text-zinc-400" />}
              >
                {t.admin.projects.bulkFeatureOffBtn}
              </Button>
            </div>
          }
        />
      )}

      {/* 10. Confirm Bulk Delete Dialog */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={t.admin.projects.bulkDeleteDialogTitle.replace("{count}", String(selectedIds.length))}
        description={
          <span>
            {t.admin.projects.bulkDeleteDialogDesc.replace("{count}", String(selectedIds.length))}
          </span>
        }
        confirmText={t.admin.projects.bulkDeleteConfirmBtn.replace("{count}", String(selectedIds.length))}
        cancelText={t.admin.projects.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* 9. Page Header Customization Modal (Lazy-Loaded) */}
      {headerModalOpen && (
        <PageHeaderModal
          isOpen={headerModalOpen}
          onClose={() => setHeaderModalOpen(false)}
          pageKey="projects"
          pageTitle="Katalog Proyek & Portofolio (/projects)"
          initialHeader={pageHeader}
          hasTag={false}
          onSuccess={(updated) => setPageHeader(updated)}
        />
      )}

      {/* 10. Floating Action Button (FAB) for Quick Project Creation & Scroll-to-Top */}
      <AdminFloatingActionButton
        href="/admin/projects/create"
        label={t.admin.projects.addProject}
        icon={<Plus className="w-5 h-5" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default ProjectsClient;

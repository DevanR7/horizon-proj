"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Award, Sliders, ExternalLink, Star, StarOff, Trash2 } from "lucide-react";
import { Button, toast, Pagination, ConfirmDialog } from "@/components/ui";
import { useDebounce } from "@/hooks/useDebounce";
import { useLanguage } from "@/context/LanguageContext";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminFloatingActionButton,
  AdminFloatingBar,
} from "@/components/admin";
import {
  saveCertificationAction,
  deleteCertificationAction,
  toggleCertificationFeaturedAction,
  duplicateCertificationAction,
  reorderCertificationsAction,
  bulkDeleteCertificationsAction,
  bulkToggleCertificationFeaturedAction,
} from "./actions";
import { CertificationItem } from "./types";
import { CertificationStatsCards } from "./components/CertificationStatsCards";
import { CertificationFilterToolbar } from "./components/CertificationFilterToolbar";
import { CertificationGridView } from "./components/CertificationGridView";
import { CertificationTableView } from "./components/CertificationTableView";

interface CertificationsClientProps {
  initialCertifications: CertificationItem[];
}

export function CertificationsClient({
  initialCertifications,
}: CertificationsClientProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const cT = t.admin.certifications;

  const [certifications, setCertifications] =
    useState<CertificationItem[]>(initialCertifications);

  // Sync state if initialCertifications changes
  React.useEffect(() => {
    setCertifications(initialCertifications);
  }, [initialCertifications]);

  // Filtering & Sorting State
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("ORDER_ASC");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  // Modal states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);
  const [previewCert, setPreviewCert] = useState<CertificationItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CertificationItem | null>(null);

  const [isPending, startTransition] = useTransition();

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    certifications.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [certifications]);

  // Reset page and selection when filters change
  React.useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [debouncedSearch, typeFilter, selectedCategory, statusFilter, sortBy]);

  // Filtered & Sorted Certifications
  const filteredCertifications = useMemo(() => {
    return certifications
      .filter((item) => {
        // Type filter (CERTIFICATION, COURSE, BOOTCAMP, WORKSHOP)
        if (typeFilter !== "ALL" && item.type !== typeFilter) {
          return false;
        }

        // Category filter
        if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
          return false;
        }

        // Status filter
        if (statusFilter === "VERIFIED" && !item.credentialId && !item.credentialUrl) {
          return false;
        }
        if (statusFilter === "LIFETIME" && !item.doesNotExpire) {
          return false;
        }
        if (statusFilter === "HAS_FILE" && !item.fileUrl) {
          return false;
        }
        if (statusFilter === "FEATURED" && !item.isFeatured) {
          return false;
        }

        // Search query
        if (!debouncedSearch) return true;
        const q = debouncedSearch.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.issuer.toLowerCase().includes(q) ||
          (item.credentialId && item.credentialId.toLowerCase().includes(q)) ||
          (item.skills && item.skills.toLowerCase().includes(q)) ||
          (item.description && item.description.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === "ORDER_ASC") {
          return (a.order ?? 0) - (b.order ?? 0);
        }
        if (sortBy === "DATE_DESC") {
          return new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime();
        }
        if (sortBy === "DATE_ASC") {
          return new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime();
        }
        if (sortBy === "NAME_ASC") {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === "ISSUER_ASC") {
          return a.issuer.localeCompare(b.issuer);
        }
        return 0;
      });
  }, [certifications, debouncedSearch, selectedCategory, statusFilter, sortBy]);

  const paginatedCertifications = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCertifications.slice(start, start + pageSize);
  }, [filteredCertifications, currentPage, pageSize]);

  // Bulk Selection Calculations & Handlers
  const currentPageIds = useMemo(
    () => paginatedCertifications.map((c) => c.id),
    [paginatedCertifications]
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
      const res = await bulkDeleteCertificationsAction(selectedIds);
      if (res.success) {
        toast.success(
          cT.toastBulkDeleteSuccess.replace("{count}", String(selectedIds.length))
        );
        setCertifications((prev) => prev.filter((c) => !selectedIds.includes(c.id)));
        setSelectedIds([]);
      } else {
        toast.error(res.error || cT.toastBulkDeleteFailed);
      }
      setBulkDeleteDialogOpen(false);
    });
  };

  const handleBulkToggleFeatured = (isFeatured: boolean) => {
    if (selectedIds.length === 0) return;
    const targetIds = [...selectedIds];
    setCertifications((prev) =>
      prev.map((c) => (targetIds.includes(c.id) ? { ...c, isFeatured } : c))
    );

    startTransition(async () => {
      const res = await bulkToggleCertificationFeaturedAction(targetIds, isFeatured);
      if (res.success) {
        toast.success(
          cT.toastBulkFeaturedSuccess.replace("{count}", String(targetIds.length))
        );
        setSelectedIds([]);
      } else {
        // Revert
        setCertifications((prev) =>
          prev.map((c) => {
            if (!targetIds.includes(c.id)) return c;
            const original = initialCertifications.find((o) => o.id === c.id);
            return original || c;
          })
        );
        toast.error(res.error || cT.toastFeaturedFailed);
      }
    });
  };

  // Handlers
  const handleOpenAdd = () => {
    router.push("/admin/certifications/create");
  };

  const handleOpenEdit = (cert: CertificationItem) => {
    router.push(`/admin/certifications/${cert.id}/edit`);
  };

  const handleOpenPreview = (cert: CertificationItem) => {
    router.push(`/admin/certifications/${cert.id}`);
  };

  const handleToggleFeatured = async (cert: CertificationItem) => {
    const nextStatus = !cert.isFeatured;
    setCertifications((prev) =>
      prev.map((c) => (c.id === cert.id ? { ...c, isFeatured: nextStatus } : c))
    );

    const res = await toggleCertificationFeaturedAction(cert.id, nextStatus);
    if (res.success) {
      toast.success(
        nextStatus
          ? cT.toastFeaturedOn.replace("{name}", cert.name)
          : cT.toastFeaturedOff.replace("{name}", cert.name)
      );
    } else {
      // Revert optimistic update
      setCertifications((prev) =>
        prev.map((c) => (c.id === cert.id ? cert : c))
      );
      toast.error(res.error || cT.toastFeaturedFailed);
    }
  };

  const handleDuplicate = (cert: CertificationItem) => {
    startTransition(async () => {
      const res = await duplicateCertificationAction(cert.id);
      if (res.success && res.certification) {
        toast.success(cT.toastDuplicated.replace("{name}", cert.name));
        setCertifications((prev) => [
          {
            ...res.certification!,
            issueDate: new Date(res.certification!.issueDate),
            expiryDate: res.certification!.expiryDate
              ? new Date(res.certification!.expiryDate)
              : null,
            createdAt: new Date(res.certification!.createdAt),
            updatedAt: new Date(res.certification!.updatedAt),
          },
          ...prev,
        ]);
      } else {
        toast.error(res.error || cT.toastDuplicateFailed);
      }
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const targetName = deleteTarget.name;

    startTransition(async () => {
      const res = await deleteCertificationAction(targetId);
      if (res.success) {
        toast.success(cT.toastDeleted.replace("{name}", targetName));
        setCertifications((prev) => prev.filter((item) => item.id !== targetId));
      } else {
        toast.error(res.error || cT.toastDeleteFailed);
      }
      setDeleteTarget(null);
    });
  };

  const handleFormSubmit = (formData: FormData) => {
    startTransition(async () => {
      const res = await saveCertificationAction(formData);
      if (res.success && res.certification) {
        const item: CertificationItem = {
          ...res.certification,
          issueDate: new Date(res.certification.issueDate),
          expiryDate: res.certification.expiryDate
            ? new Date(res.certification.expiryDate)
            : null,
          createdAt: new Date(res.certification.createdAt),
          updatedAt: new Date(res.certification.updatedAt),
        };

        if (editingCert) {
          setCertifications((prev) =>
            prev.map((c) => (c.id === item.id ? item : c))
          );
          toast.success(cT.toastUpdated);
        } else {
          setCertifications((prev) => [item, ...prev]);
          toast.success(cT.toastCreated);
        }

        setFormModalOpen(false);
        setEditingCert(null);
      } else {
        toast.error(res.error || cT.toastSaveFailed);
      }
    });
  };

  const handleReorder = (fromId: number, toId: number) => {
    const list = [...certifications];
    const fromIdx = list.findIndex((i) => i.id === fromId);
    const toIdx = list.findIndex((i) => i.id === toId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

    const previousList = certifications;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);

    const reordered = list.map((item, idx) => ({ ...item, order: idx }));
    setCertifications(reordered);

    startTransition(async () => {
      const res = await reorderCertificationsAction(reordered.map((item) => item.id));
      if (res.success) {
        toast.success(cT.toastReordered);
      } else {
        toast.error(res.error || cT.toastReorderFailed);
        setCertifications(previousList);
      }
    });
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    typeFilter !== "ALL" ||
    selectedCategory !== "ALL" ||
    statusFilter !== "ALL";

  const handleResetFilters = () => {
    setSearch("");
    setTypeFilter("ALL");
    setSelectedCategory("ALL");
    setStatusFilter("ALL");
    setSortBy("ORDER_ASC");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Page Header */}
      <AdminPageHeader
        category={cT.category}
        title={cT.pageTitle}
        subtitle={cT.pageSubtitle}
        actions={
          <div className="flex items-center gap-2">
            <a
              href="/certificates"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>{cT.viewPublic}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
            <Link
              href="/admin/certifications/create"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#800020] via-[#990026] to-[#800020] dark:from-[#6b081e] dark:via-[#800020] dark:to-[#8e0f28] hover:brightness-110 shadow-md shadow-[#800020]/20 border border-[#a51d35]/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{cT.addCertification}</span>
            </Link>
          </div>
        }
      />

      {/* 2. Stats Cards */}
      <CertificationStatsCards certifications={certifications} />

      {/* 3, 4, 5. Main Certifications Display & Toolbar */}
      {viewMode === "table" ? (
        <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden flex flex-col">
          <CertificationFilterToolbar
            search={search}
            onSearchChange={setSearch}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            categories={categories}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            filteredCount={filteredCertifications.length}
            totalCount={certifications.length}
            selectedCount={selectedIds.length}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
            integrated={true}
          />
          <div className="min-h-[340px] flex-1">
            {filteredCertifications.length === 0 ? (
              <div className="p-8">
                <AdminEmptyState
                  icon={<Award className="w-6 h-6 text-[#800020] dark:text-[#ffb2b6]" />}
                  title={
                    hasActiveFilters
                      ? cT.emptyFilteredTitle
                      : cT.emptyInitialTitle
                  }
                  description={
                    hasActiveFilters
                      ? cT.emptyFilteredDesc
                      : cT.emptyInitialDesc
                  }
                  action={
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={hasActiveFilters ? handleResetFilters : handleOpenAdd}
                    >
                      {hasActiveFilters ? cT.resetFilters : cT.createFirstCert}
                    </Button>
                  }
                />
              </div>
            ) : (
              <CertificationTableView
                certifications={paginatedCertifications}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onSelectAll={handleSelectAll}
                onPreview={handleOpenPreview}
                onEdit={handleOpenEdit}
                onDuplicate={handleDuplicate}
                onDelete={(cert) => setDeleteTarget(cert)}
                onToggleFeatured={handleToggleFeatured}
                onReorder={handleReorder}
                integrated={true}
              />
            )}
          </div>
          {filteredCertifications.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredCertifications.length}
              pageSize={pageSize}
              pageSizeOptions={[9, 18, 27, 45]}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              integrated={true}
            />
          )}
        </div>
      ) : (
        <>
          <CertificationFilterToolbar
            search={search}
            onSearchChange={setSearch}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            categories={categories}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            filteredCount={filteredCertifications.length}
            totalCount={certifications.length}
            selectedCount={selectedIds.length}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
          />
          <div className="min-h-[340px] transition-opacity duration-150">
            {filteredCertifications.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-6">
                <AdminEmptyState
                  icon={<Award className="w-6 h-6 text-[#800020] dark:text-[#ffb2b6]" />}
                  title={
                    hasActiveFilters
                      ? cT.emptyFilteredTitle
                      : cT.emptyInitialTitle
                  }
                  description={
                    hasActiveFilters
                      ? cT.emptyFilteredDesc
                      : cT.emptyInitialDesc
                  }
                  action={
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={hasActiveFilters ? handleResetFilters : handleOpenAdd}
                    >
                      {hasActiveFilters ? cT.resetFilters : cT.createFirstCert}
                    </Button>
                  }
                />
              </div>
            ) : (
              <CertificationGridView
                certifications={paginatedCertifications}
                selectedIds={selectedIds}
                onSelectRow={handleSelectRow}
                onPreview={handleOpenPreview}
                onEdit={handleOpenEdit}
                onDuplicate={handleDuplicate}
                onDelete={(cert) => setDeleteTarget(cert)}
                onToggleFeatured={handleToggleFeatured}
              />
            )}
          </div>
          {filteredCertifications.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredCertifications.length}
              pageSize={pageSize}
              pageSizeOptions={[9, 18, 27, 45]}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          )}
        </>
      )}

      {/* 6. Delete Single Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={cT.deleteConfirmTitle}
        description={cT.deleteConfirmDesc
          .replace("{name}", deleteTarget?.name || "")
          .replace("{issuer}", deleteTarget?.issuer || "")}
        confirmText={cT.deleteConfirmBtn}
        cancelText={cT.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* 7. Bulk Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={cT.bulkDeleteDialogTitle.replace("{count}", String(selectedIds.length))}
        description={cT.bulkDeleteDialogDesc.replace("{count}", String(selectedIds.length))}
        confirmText={cT.bulkDeleteConfirmBtn}
        cancelText={cT.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* 8. Floating Action Bar for Bulk Selection */}
      {selectedIds.length > 0 && (
        <AdminFloatingBar
          show={true}
          status="changed"
          message={cT.bulkSelectedCount.replace("{count}", String(selectedIds.length))}
          description={cT.bulkSelectedDesc}
          saveLabel={cT.bulkDeleteBtn}
          saveIcon={<Trash2 className="w-4 h-4" />}
          onSave={() => setBulkDeleteDialogOpen(true)}
          isLoading={isPending}
          onCancel={() => setSelectedIds([])}
          cancelLabel={cT.deselectAll}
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
                {cT.bulkFeaturedOnBtn}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleBulkToggleFeatured(false)}
                disabled={isPending}
                leftIcon={<Star className="w-3.5 h-3.5 text-zinc-400" />}
              >
                {cT.bulkFeaturedOffBtn}
              </Button>
            </div>
          }
        />
      )}

      {/* 9. Floating Action Button (FAB) for Quick Creation & Scroll-to-Top */}
      <AdminFloatingActionButton
        href="/admin/certifications/create"
        label={cT.addCertification}
        icon={<Plus className="w-5 h-5" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

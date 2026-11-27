"use client";

import React, { useState, useMemo, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ExternalLink, Eye, EyeOff, Trash2 } from "lucide-react";
import { Button, Pagination, ConfirmDialog, toast, Badge } from "@/components/ui";
import { AdminPageHeader, AdminFloatingBar, AdminTableCheckbox } from "@/components/admin";
import { useDebounce } from "@/hooks/useDebounce";
import {
  PartnerItem,
  PartnerTypeFilter,
  PartnerStatusFilter,
  PartnerSortOption,
} from "./types";
import {
  deletePartnerAction,
  togglePartnerFeaturedAction,
  duplicatePartnerAction,
  reorderPartnersAction,
  bulkTogglePartnerFeaturedAction,
  bulkDeletePartnersAction,
  toggleClientsSectionVisibilityAction,
} from "./actions";
import { cn } from "@/lib/utils";
import { PartnerStatsCards } from "./components/PartnerStatsCards";
import { PartnerFilterToolbar } from "./components/PartnerFilterToolbar";
import { PartnerCardView } from "./components/PartnerCardView";
import { PartnerTableView } from "./components/PartnerTableView";

interface ClientsClientProps {
  initialPartners: PartnerItem[];
  initialSectionVisible?: boolean;
}

export function ClientsClient({
  initialPartners = [],
  initialSectionVisible = true,
}: ClientsClientProps) {
  const router = useRouter();
  const [partners, setPartners] = useState<PartnerItem[]>(initialPartners);
  const [isSectionVisible, setIsSectionVisible] = useState<boolean>(initialSectionVisible);
  const [isPending, startTransition] = useTransition();

  // Search & Filter state
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [typeFilter, setTypeFilter] = useState<PartnerTypeFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<PartnerStatusFilter>("ALL");
  const [sortBy, setSortBy] = useState<PartnerSortOption>("ORDER_ASC");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Selection & Bulk state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  // Single Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<PartnerItem | null>(null);

  // Sync state if initialPartners changes from server
  React.useEffect(() => {
    setPartners(initialPartners);
  }, [initialPartners]);

  // Reset pagination when filters change
  React.useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [debouncedSearch, typeFilter, statusFilter, sortBy]);

  // Filtering & Sorting
  const filteredPartners = useMemo(() => {
    return partners
      .filter((p) => {
        // Type filter
        if (typeFilter !== "ALL" && p.type !== typeFilter) {
          return false;
        }

        // Status filter
        if (statusFilter === "FEATURED" && !p.isFeatured) {
          return false;
        }
        if (statusFilter === "HIDDEN" && p.isFeatured) {
          return false;
        }

        // Search query
        if (!debouncedSearch.trim()) return true;
        const q = debouncedSearch.toLowerCase().trim();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.industry && p.industry.toLowerCase().includes(q)) ||
          (p.projectScope && p.projectScope.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.websiteUrl && p.websiteUrl.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === "ORDER_ASC") {
          return (a.order ?? 0) - (b.order ?? 0);
        }
        if (sortBy === "NAME_ASC") {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === "NAME_DESC") {
          return b.name.localeCompare(a.name);
        }
        if (sortBy === "DATE_DESC") {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === "DATE_ASC") {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        return 0;
      });
  }, [partners, debouncedSearch, typeFilter, statusFilter, sortBy]);

  // Paginated partners
  const paginatedPartners = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPartners.slice(start, start + pageSize);
  }, [filteredPartners, currentPage, pageSize]);

  const hasActiveFilters =
    Boolean(debouncedSearch.trim()) ||
    typeFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    sortBy !== "ORDER_ASC";

  const handleResetFilters = () => {
    setSearch("");
    setTypeFilter("ALL");
    setStatusFilter("ALL");
    setSortBy("ORDER_ASC");
    setCurrentPage(1);
    setSelectedIds([]);
  };

  // Selection handlers
  const handleSelectRow = (id: number, selected: boolean) => {
    setSelectedIds((prev) =>
      selected ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedIds(paginatedPartners.map((p) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  // Drag & drop reorder
  const handleReorder = (fromId: number, toId: number) => {
    const fromIndex = partners.findIndex((p) => p.id === fromId);
    const toIndex = partners.findIndex((p) => p.id === toId);
    if (fromIndex === -1 || toIndex === -1) return;

    const updated = [...partners];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);

    const reorderedItems = updated.map((item, idx) => ({
      ...item,
      order: idx + 1,
    }));

    setPartners(reorderedItems);

    startTransition(async () => {
      const res = await reorderPartnersAction(
        reorderedItems.map((p) => ({ id: p.id, order: p.order }))
      );
      if (res.success) {
        toast.success("Urutan klien berhasil disimpan!");
      } else {
        toast.error(res.error || "Gagal menyimpan urutan baru.");
      }
    });
  };

  // Toggle master section visibility on About page
  const handleToggleSectionVisibility = () => {
    const nextState = !isSectionVisible;
    setIsSectionVisible(nextState);

    startTransition(async () => {
      const res = await toggleClientsSectionVisibilityAction(nextState);
      if (res.success) {
        toast.success(
          nextState
            ? "Section Klien di halaman About sekarang AKTIF (ditampilkan)!"
            : "Section Klien di halaman About berhasil DINONAKTIFKAN (disembunyikan)."
        );
      } else {
        setIsSectionVisible(!nextState);
        toast.error(res.error || "Gagal memperbarui status visibilitas section.");
      }
    });
  };

  // Toggle showcase
  const handleToggleFeatured = (partner: PartnerItem) => {
    const nextStatus = !partner.isFeatured;
    setPartners((prev) =>
      prev.map((p) => (p.id === partner.id ? { ...p, isFeatured: nextStatus } : p))
    );

    startTransition(async () => {
      const res = await togglePartnerFeaturedAction(partner.id, nextStatus);
      if (res.success) {
        toast.success(
          nextStatus
            ? `Klien "${partner.name}" sekarang aktif di showcase publik!`
            : `Klien "${partner.name}" disembunyikan dari showcase.`
        );
      } else {
        // Revert optimistic update
        setPartners((prev) =>
          prev.map((p) => (p.id === partner.id ? partner : p))
        );
        toast.error(res.error || "Gagal mengubah status tayang.");
      }
    });
  };

  // Duplicate
  const handleDuplicate = (partner: PartnerItem) => {
    startTransition(async () => {
      const res = await duplicatePartnerAction(partner.id);
      if (res.success && res.partner) {
        toast.success(`Berhasil menduplikasi "${partner.name}"!`);
        setPartners((prev) => [res.partner!, ...prev]);
      } else {
        toast.error(res.error || "Gagal menduplikasi data klien.");
      }
    });
  };

  // Single Delete
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const targetName = deleteTarget.name;

    startTransition(async () => {
      const res = await deletePartnerAction(targetId);
      if (res.success) {
        toast.success(`Data klien "${targetName}" berhasil dihapus.`);
        setPartners((prev) => prev.filter((p) => p.id !== targetId));
        setSelectedIds((prev) => prev.filter((id) => id !== targetId));
      } else {
        toast.error(res.error || "Gagal menghapus data klien.");
      }
      setDeleteTarget(null);
    });
  };

  // Bulk actions
  const handleBulkShow = () => {
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await bulkTogglePartnerFeaturedAction(selectedIds, true);
      if (res.success) {
        setPartners((prev) =>
          prev.map((p) =>
            selectedIds.includes(p.id) ? { ...p, isFeatured: true } : p
          )
        );
        toast.success(`${selectedIds.length} klien berhasil diaktifkan di showcase!`);
        setSelectedIds([]);
      } else {
        toast.error(res.error || "Gagal memperbarui status massal.");
      }
    });
  };

  const handleBulkHide = () => {
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await bulkTogglePartnerFeaturedAction(selectedIds, false);
      if (res.success) {
        setPartners((prev) =>
          prev.map((p) =>
            selectedIds.includes(p.id) ? { ...p, isFeatured: false } : p
          )
        );
        toast.success(`${selectedIds.length} klien berhasil disembunyikan dari showcase.`);
        setSelectedIds([]);
      } else {
        toast.error(res.error || "Gagal memperbarui status massal.");
      }
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await bulkDeletePartnersAction(selectedIds);
      if (res.success) {
        setPartners((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
        toast.success(`${selectedIds.length} klien berhasil dihapus.`);
        setSelectedIds([]);
        setBulkDeleteDialogOpen(false);
      } else {
        toast.error(res.error || "Gagal menghapus klien terpilih.");
      }
    });
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-20">
      {/* Unified Admin Page Header */}
      <AdminPageHeader
        category="Rekam Jejak & Reputasi"
        badgeText="Kredibilitas Industri"
        title="Klien & Mitra Kolaborasi"
        subtitle="Kelola data klien nyata, logo brand, sektor industri, dan ruang lingkup proyek yang tampil di showcase publik."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleToggleSectionVisibility}
              disabled={isPending}
              title={
                isSectionVisible
                  ? "Klik untuk menyembunyikan seluruh section klien dari halaman About publik"
                  : "Klik untuk menampilkan kembali section klien di halaman About publik"
              }
              className={cn(
                "inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer select-none",
                isSectionVisible
                  ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60"
                  : "bg-zinc-100 hover:bg-zinc-200 text-zinc-600 border-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-800"
              )}
            >
              <span
                className={cn(
                  "w-2 h-2 rounded-full shrink-0 transition-colors",
                  isSectionVisible ? "bg-emerald-500 animate-pulse" : "bg-zinc-400"
                )}
              />
              <span>Section di About: {isSectionVisible ? "Aktif" : "Nonaktif"}</span>
            </button>

            <a
              href="/about"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>Lihat Web Publik</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>

            <Link href="/admin/clients/create">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Tambah Klien / Partner
              </Button>
            </Link>
          </div>
        }
      />

      {/* KPI Stats Strip */}
      <PartnerStatsCards partners={partners} />

      {/* Filter & Search Toolbar */}
      <PartnerFilterToolbar
        search={search}
        onSearchChange={setSearch}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filteredCount={filteredPartners.length}
        totalCount={partners.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      {/* Quick Selection Strip */}
      {paginatedPartners.length > 0 && (
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 text-xs">
          <div className="flex items-center gap-2.5">
            <AdminTableCheckbox
              checked={
                paginatedPartners.length > 0 &&
                paginatedPartners.every((p) => selectedIds.includes(p.id))
              }
              indeterminate={
                paginatedPartners.some((p) => selectedIds.includes(p.id)) &&
                !paginatedPartners.every((p) => selectedIds.includes(p.id))
              }
              onChange={(checked) => handleSelectAll(checked)}
              aria-label="Pilih semua klien di halaman ini"
            />
            <span className="text-zinc-600 dark:text-zinc-400 font-medium">
              Pilih Semua di Halaman Ini ({paginatedPartners.length})
            </span>
          </div>
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <Badge variant="burgundy" size="sm">
                {selectedIds.length} dipilih
              </Badge>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 underline font-medium cursor-pointer"
              >
                Batalkan Pilihan
              </button>
            </div>
          )}
        </div>
      )}

      {/* Content View: Grid or Table */}
      {viewMode === "grid" ? (
        <PartnerCardView
          partners={paginatedPartners}
          selectedIds={selectedIds}
          onSelectRow={handleSelectRow}
          onToggleFeatured={handleToggleFeatured}
          onDuplicate={handleDuplicate}
          onDelete={(p) => setDeleteTarget(p)}
          onOpenCreate={() => router.push("/admin/clients/create")}
        />
      ) : (
        <PartnerTableView
          partners={paginatedPartners}
          selectedIds={selectedIds}
          onSelectRow={handleSelectRow}
          onSelectAll={handleSelectAll}
          onToggleFeatured={handleToggleFeatured}
          onDuplicate={handleDuplicate}
          onDelete={(p) => setDeleteTarget(p)}
          onOpenCreate={() => router.push("/admin/clients/create")}
          onReorder={sortBy === "ORDER_ASC" && !debouncedSearch ? handleReorder : undefined}
        />
      )}

      {/* Pagination */}
      {filteredPartners.length > pageSize && (
        <div className="pt-2">
          <Pagination
            currentPage={currentPage}
            totalItems={filteredPartners.length}
            pageSize={pageSize}
            pageSizeOptions={[6, 9, 12, 24]}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
          />
        </div>
      )}

      {/* Bulk Action Floating Bar */}
      {selectedIds.length > 0 && (
        <AdminFloatingBar
          show={true}
          status="changed"
          message={`${selectedIds.length} entitas dipilih`}
          description="Lakukan aksi serentak untuk semua entitas yang ditandai."
          saveLabel="Tampilkan di Web"
          saveIcon={<Eye className="w-4 h-4" />}
          onSave={handleBulkShow}
          isLoading={isPending}
          onCancel={() => setSelectedIds([])}
          cancelLabel="Batal Pilih"
          extraActions={
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleBulkHide}
                disabled={isPending}
                leftIcon={<EyeOff className="w-3.5 h-3.5" />}
              >
                Sembunyikan
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setBulkDeleteDialogOpen(true)}
                disabled={isPending}
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              >
                Hapus ({selectedIds.length})
              </Button>
            </div>
          }
        />
      )}

      {/* Confirm Delete Dialog (Single) */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Data Klien?"
        description={
          <span>
            Apakah Anda yakin ingin menghapus <strong>{deleteTarget?.name}</strong> dari daftar klien?
            Tindakan ini permanen dan akan menghapus logo serta data kolaborasi dari portofolio publik.
          </span>
        }
        confirmText="Ya, Hapus Klien"
        cancelText="Batal"
        variant="danger"
        isLoading={isPending}
      />

      {/* Confirm Delete Dialog (Bulk) */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={`Hapus ${selectedIds.length} Klien Terpilih?`}
        description={
          <span>
            Apakah Anda yakin ingin menghapus secara massal <strong>{selectedIds.length} entitas klien</strong> yang dipilih?
            Tindakan ini tidak dapat dibatalkan.
          </span>
        }
        confirmText={`Ya, Hapus ${selectedIds.length} Klien`}
        cancelText="Batal"
        variant="danger"
        isLoading={isPending}
      />
    </div>
  );
}

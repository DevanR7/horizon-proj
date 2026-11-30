"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Button, Input, Chip, ConfirmDialog, Badge, toast } from "@/components/ui";
import {
  AdminEmptyState,
  AdminPageHeader,
  AdminTableCheckbox,
  AdminFloatingBar,
} from "@/components/admin";
import { ResumeCard, ResumeItem } from "./components/ResumeCard";
import { bulkDeleteResumesAction, bulkSetResumesActiveAction } from "./actions";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

const ResumeUploadModal = dynamic(
  () => import("./components/ResumeUploadModal").then((m) => m.ResumeUploadModal),
  { ssr: false }
);
const ResumeEditModal = dynamic(
  () => import("./components/ResumeEditModal").then((m) => m.ResumeEditModal),
  { ssr: false }
);
const ResumePdfPreviewModal = dynamic(
  () => import("./components/ResumePdfPreviewModal").then((m) => m.ResumePdfPreviewModal),
  { ssr: false }
);

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

interface ResumesClientProps {
  initialResumes: ResumeItem[];
}

export function ResumesClient({ initialResumes }: ResumesClientProps) {
  const router = useRouter();
  const [resumes, setResumes] = useState<ResumeItem[]>(initialResumes);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedTag, setSelectedTag] = useState<string>("ALL");

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingResume, setEditingResume] = useState<ResumeItem | null>(null);
  const [previewingResume, setPreviewingResume] = useState<ResumeItem | null>(null);

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isBulkUpdatingStatus, setIsBulkUpdatingStatus] = useState(false);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);

  useEffect(() => {
    setResumes(initialResumes);
  }, [initialResumes]);

  // Extract unique tags
  const tags = Array.from(
    new Set(
      resumes
        .map((r) => r.versionTag)
        .filter((t): t is string => Boolean(t && t.trim()))
    )
  );

  const activeCount = resumes.filter((r) => r.isActive).length;
  const inactiveCount = resumes.length - activeCount;

  // Filtered resumes
  const filteredResumes = resumes.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.description && r.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && r.isActive) ||
      (statusFilter === "INACTIVE" && !r.isActive);

    const matchesTag = selectedTag === "ALL" || r.versionTag === selectedTag;

    return matchesSearch && matchesStatus && matchesTag;
  });

  const handleRefresh = () => {
    router.refresh();
  };

  const handleToggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredResumes.length && filteredResumes.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredResumes.map((r) => r.id)));
    }
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleBulkSetActive = async (targetActive: boolean) => {
    if (selectedIds.size === 0) return;
    setIsBulkUpdatingStatus(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await bulkSetResumesActiveAction(ids, targetActive);
      if (res.success) {
        toast.success(
          targetActive
            ? `${res.count ?? ids.length} berkas CV diaktifkan untuk publik.`
            : `${res.count ?? ids.length} berkas CV dinonaktifkan dari publik.`
        );
        setSelectedIds(new Set());
        handleRefresh();
      } else {
        toast.error(res.error || "Gagal memperbarui status berkas CV.");
      }
    } catch {
      toast.error("Terjadi kesalahan saat mengubah status berkas CV.");
    } finally {
      setIsBulkUpdatingStatus(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setIsBulkDeleting(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await bulkDeleteResumesAction(ids);
      if (res.success) {
        setResumes((prev) => prev.filter((r) => !selectedIds.has(r.id)));
        toast.success(`${res.count ?? ids.length} berkas CV berhasil dihapus.`);
        setSelectedIds(new Set());
        setShowBulkDeleteConfirm(false);
        handleRefresh();
      } else {
        toast.error(res.error || "Gagal menghapus berkas CV.");
      }
    } catch {
      toast.error("Terjadi kesalahan saat menghapus berkas CV.");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const primaryResume = resumes.find((r) => r.isActive && r.isPrimary);

  return (
    <div className="flex flex-col gap-6 font-sans pb-32">
      {/* 1. Header with Global Actions */}
      <AdminPageHeader
        category="MANAJEMEN DOKUMEN"
        badgeText="Multi-Version CV Repository"
        title="Berkas CV / Resume"
        subtitle="Kelola multi-versi Curriculum Vitae (PDF maksimal 5 MB) serta atur versi CV mana saja yang aktif ditampilkan ke pengunjung."
        actions={
          <div className="flex items-center gap-2">
            {primaryResume && (
              <a
                href={primaryResume.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="hidden md:inline-flex"
              >
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<ExternalLink className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                >
                  Unduh CV Utama
                </Button>
              </a>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsUploadOpen(true)}
              leftIcon={<Plus className="w-4 h-4" />}
              className="shadow-sm"
            >
              Unggah CV Baru
            </Button>
          </div>
        }
      />

      {/* 2. Security & Public Active CV Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Security Shield Banner */}
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold font-geist text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <span>Keamanan Berkas Aktif</span>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.2 rounded">
                Maks. 5 MB
              </span>
            </h4>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed truncate">
              Validasi ketat MIME type dan signature binary <code className="text-emerald-600 dark:text-emerald-400">%PDF-</code> pada seluruh berkas CV.
            </p>
          </div>
        </div>

        {/* Active Public CV Summary Banner */}
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0">
              <CheckCircle2
                className={`w-5 h-5 ${
                  activeCount > 0 ? "text-emerald-500" : "text-zinc-400"
                }`}
              />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-mono font-bold text-zinc-400 block tracking-wider">
                Status Unduhan Publik ({activeCount} Aktif · {inactiveCount} Nonaktif)
              </span>
              <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white truncate block">
                {activeCount === 0
                  ? "Semua CV nonaktif (Tombol CV publik disembunyikan)"
                  : activeCount === 1 && primaryResume
                  ? `1 CV aktif: ${primaryResume.title}`
                  : `${activeCount} pilihan CV aktif (Utama: ${primaryResume?.title || "-"})`}
              </span>
            </div>
          </div>

          {primaryResume && (
            <a
              href={primaryResume.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline shrink-0"
            >
              Lihat Utama
            </a>
          )}
        </div>
      </div>

      {/* 3. Search, Status Filter, & Version Tag Filter Bar */}
      {resumes.length > 0 && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-full sm:w-64">
              <Input
                placeholder="Cari versi CV..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <Chip
                label={`Semua (${resumes.length})`}
                selected={statusFilter === "ALL"}
                onClick={() => setStatusFilter("ALL")}
                variant="primary"
                size="sm"
              />
              <Chip
                label={`Aktif (${activeCount})`}
                selected={statusFilter === "ACTIVE"}
                onClick={() => setStatusFilter("ACTIVE")}
                variant="primary"
                size="sm"
              />
              <Chip
                label={`Nonaktif (${inactiveCount})`}
                selected={statusFilter === "INACTIVE"}
                onClick={() => setStatusFilter("INACTIVE")}
                variant="primary"
                size="sm"
              />
            </div>
          </div>

          {tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Chip
                label="Semua Tag"
                selected={selectedTag === "ALL"}
                onClick={() => setSelectedTag("ALL")}
                variant="primary"
                size="sm"
              />
              {tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  selected={selectedTag === tag}
                  onClick={() => setSelectedTag(tag)}
                  variant="primary"
                  size="sm"
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick Selection & Bulk Status Strip */}
      {filteredResumes.length > 0 && (
        <div className="flex items-center justify-between gap-3 flex-wrap px-3.5 py-2.5 bg-zinc-50 dark:bg-[#18181b] rounded-xl border border-zinc-200/70 dark:border-[#27272a]/70 text-xs">
          <div className="flex items-center gap-2.5">
            <AdminTableCheckbox
              checked={
                filteredResumes.length > 0 &&
                filteredResumes.every((r) => selectedIds.has(r.id))
              }
              indeterminate={
                filteredResumes.some((r) => selectedIds.has(r.id)) &&
                !filteredResumes.every((r) => selectedIds.has(r.id))
              }
              onChange={handleSelectAll}
              aria-label="Pilih semua berkas CV"
            />
            <span className="text-zinc-600 dark:text-zinc-400 font-medium">
              Pilih Semua ({filteredResumes.length})
            </span>
            {selectedIds.size > 0 && (
              <Badge variant="burgundy" size="sm">
                {selectedIds.size} dipilih
              </Badge>
            )}
          </div>

          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => handleBulkSetActive(true)}
                disabled={isBulkUpdatingStatus}
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              >
                Aktifkan Terpilih
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => handleBulkSetActive(false)}
                disabled={isBulkUpdatingStatus}
                leftIcon={<XCircle className="w-3.5 h-3.5 text-zinc-500" />}
              >
                Nonaktifkan Terpilih
              </Button>
              <button
                type="button"
                onClick={handleClearSelection}
                className="text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020] rounded-xs ml-1"
              >
                Batalkan ({selectedIds.size})
              </button>
            </div>
          )}
        </div>
      )}

      {/* 4. Resumes Grid or Empty State */}
      {filteredResumes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResumes.map((resume) => (
            <ResumeCard
              key={resume.id}
              resume={resume}
              isSelected={selectedIds.has(resume.id)}
              onSelect={() => handleToggleSelect(resume.id)}
              onEdit={(r) => setEditingResume(r)}
              onPreview={(r) => setPreviewingResume(r)}
              onRefresh={handleRefresh}
            />
          ))}
        </div>
      ) : (
        <div className="p-12 rounded-2xl border border-dashed border-zinc-200 dark:border-[#27272a] bg-white dark:bg-[#18181b] shadow-xs">
          <AdminEmptyState
            icon={<FileText className="w-10 h-10 text-[#800020] dark:text-[#ffb2b6]" />}
            title={resumes.length > 0 ? "Tidak Ada CV yang Cocok" : "Belum Ada Berkas CV"}
            description={
              resumes.length > 0
                ? "Tidak ada versi CV yang sesuai dengan filter pencarian atau status saat ini."
                : "Unggah berkas CV versi pertama Anda (PDF, maksimal 5 MB) untuk mengaktifkan tombol unduhan CV di portofolio publik."
            }
            action={
              resumes.length > 0 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("ALL");
                    setSelectedTag("ALL");
                  }}
                >
                  Reset Filter
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setIsUploadOpen(true)}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Unggah CV Pertama
                </Button>
              )
            }
          />
        </div>
      )}

      {/* Upload Modal */}
      {isUploadOpen && (
        <ResumeUploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          onSuccess={handleRefresh}
        />
      )}

      {/* Edit Modal */}
      {Boolean(editingResume) && (
        <ResumeEditModal
          isOpen={Boolean(editingResume)}
          onClose={() => setEditingResume(null)}
          resume={editingResume}
          onSuccess={handleRefresh}
        />
      )}

      {/* PDF Quick Preview Modal */}
      {Boolean(previewingResume) && (
        <ResumePdfPreviewModal
          isOpen={Boolean(previewingResume)}
          onClose={() => setPreviewingResume(null)}
          resume={previewingResume}
          onPrimaryChanged={() => {
            handleRefresh();
            if (previewingResume) {
              setPreviewingResume({
                ...previewingResume,
                isPrimary: true,
                isActive: true,
              });
            }
          }}
          onActiveChanged={(_id, nextActive) => {
            handleRefresh();
            if (previewingResume) {
              setPreviewingResume({
                ...previewingResume,
                isActive: nextActive,
                isPrimary: nextActive ? previewingResume.isPrimary : false,
              });
            }
          }}
        />
      )}

      {/* Bulk Floating Action Bar */}
      <AdminFloatingBar
        show={selectedIds.size > 0}
        status="changed"
        message={`${selectedIds.size} berkas CV dipilih`}
        description="Gunakan tombol Aktifkan / Nonaktifkan pada bilah pilihan atau hapus berkas terpilih"
        saveLabel="Hapus Terpilih"
        saveIcon={<Trash2 className="w-4 h-4" />}
        onSave={() => setShowBulkDeleteConfirm(true)}
        isLoading={isBulkDeleting}
        onCancel={handleClearSelection}
        cancelLabel="Batal"
        enableKeyboardShortcut={false}
      />

      {/* Bulk Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={showBulkDeleteConfirm}
        onClose={() => setShowBulkDeleteConfirm(false)}
        onConfirm={handleBulkDelete}
        title="Hapus Berkas CV Terpilih"
        description={`Apakah Anda yakin ingin menghapus ${selectedIds.size} berkas CV yang dipilih? Berkas fisik PDF akan dihapus permanen dari server.`}
        confirmText="Hapus Sekarang"
        cancelText="Batal"
        variant="danger"
        isLoading={isBulkDeleting}
      />
    </div>
  );
}

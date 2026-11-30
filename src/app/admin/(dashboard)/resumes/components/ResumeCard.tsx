"use client";

import React, { useState } from "react";
import {
  FileText,
  Star,
  ExternalLink,
  Edit2,
  Trash2,
  Clock,
  HardDrive,
  Eye,
  Download,
} from "lucide-react";
import { Button, Badge, ConfirmDialog, Switch, Tooltip, toast } from "@/components/ui";
import { AdminTableCheckbox } from "@/components/admin";
import {
  setPrimaryResumeAction,
  deleteResumeAction,
  toggleResumeActiveAction,
} from "../actions";
import { stripHtml } from "@/lib/utils";

export interface ResumeItem {
  id: number;
  title: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  versionTag: string | null;
  isPrimary: boolean;
  isActive: boolean;
  downloadCount: number;
  description: string | null;
  createdAt: Date | string;
}

interface ResumeCardProps {
  resume: ResumeItem;
  onEdit: (resume: ResumeItem) => void;
  onPreview?: (resume: ResumeItem) => void;
  onRefresh: () => void;
  isSelected?: boolean;
  onSelect?: () => void;
}

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDate(dateInput: Date | string) {
  const d = new Date(dateInput);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ResumeCard({
  resume,
  onEdit,
  onPreview,
  onRefresh,
  isSelected,
  onSelect,
}: ResumeCardProps) {
  const [isSettingPrimary, setIsSettingPrimary] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const handleSetPrimary = async () => {
    setIsSettingPrimary(true);
    try {
      const res = await setPrimaryResumeAction(resume.id);
      if (res.success) {
        toast.success(`"${resume.title}" kini aktif dan menjadi CV Utama publik.`);
        onRefresh();
      } else {
        toast.error(res.error || "Gagal menetapkan CV utama.");
      }
    } catch {
      toast.error("Terjadi kesalahan.");
    } finally {
      setIsSettingPrimary(false);
    }
  };

  const handleToggleActive = async (nextActive: boolean) => {
    setIsTogglingActive(true);
    try {
      const res = await toggleResumeActiveAction(resume.id, nextActive);
      if (res.success) {
        toast.success(
          nextActive
            ? `"${resume.title}" diaktifkan untuk pilihan unduhan publik.`
            : `"${resume.title}" dinonaktifkan dari unduhan publik.`
        );
        onRefresh();
      } else {
        toast.error(res.error || "Gagal mengubah status CV.");
      }
    } catch {
      toast.error("Terjadi kesalahan saat mengubah status CV.");
    } finally {
      setIsTogglingActive(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteResumeAction(resume.id);
      if (res.success) {
        toast.success(`Versi CV "${resume.title}" berhasil dihapus.`);
        setShowConfirmDelete(false);
        onRefresh();
      } else {
        toast.error(res.error || "Gagal menghapus CV.");
      }
    } catch {
      toast.error("Terjadi kesalahan.");
    } finally {
      setIsDeleting(false);
    }
  };

  const plainDesc = stripHtml(resume.description);

  return (
    <>
      <div
        className={`rounded-2xl border transition-all duration-200 bg-white dark:bg-[#18181b] p-5 shadow-xs font-sans flex flex-col justify-between gap-4 ${
          isSelected
            ? "border-sky-500 ring-2 ring-sky-500/20 bg-sky-50/20 dark:bg-sky-950/10"
            : !resume.isActive
            ? "border-zinc-200/70 dark:border-[#27272a]/70 opacity-75"
            : resume.isPrimary
            ? "border-emerald-500/40 dark:border-emerald-500/30 ring-1 ring-emerald-500/20"
            : "border-zinc-200/90 dark:border-[#27272a] hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                !resume.isActive
                  ? "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-500 border-zinc-200 dark:border-zinc-700"
                  : resume.isPrimary
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                  : "bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] border-[#800020]/20 dark:border-[#ffb2b6]/20"
              }`}
            >
              <FileText className="w-5 h-5" />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h4
                  onClick={() => onPreview && onPreview(resume)}
                  className={`text-sm font-bold font-geist text-zinc-900 dark:text-white truncate max-w-full ${
                    onPreview
                      ? "cursor-pointer hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors focus-visible:outline-none focus-visible:underline"
                      : ""
                  }`}
                  tabIndex={onPreview ? 0 : undefined}
                  role={onPreview ? "button" : undefined}
                  onKeyDown={
                    onPreview
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onPreview(resume);
                          }
                        }
                      : undefined
                  }
                >
                  {resume.title}
                </h4>
                {resume.isActive ? (
                  <Badge variant="emerald" size="sm">
                    {resume.isPrimary ? "CV UTAMA PUBLIK" : "AKTIF"}
                  </Badge>
                ) : (
                  <Badge variant="zinc" size="sm">
                    NONAKTIF
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap text-[11px] text-zinc-500 dark:text-zinc-400">
                {resume.versionTag && (
                  <Badge variant="zinc" size="sm">
                    {resume.versionTag}
                  </Badge>
                )}
                <span className="flex items-center gap-1 font-mono">
                  <HardDrive className="w-3 h-3" />
                  {formatBytes(resume.fileSize)}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(resume.createdAt)}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-mono">
                  <Download className="w-3 h-3" />
                  {resume.downloadCount}x
                </span>
              </div>
            </div>
          </div>

          {/* Direct Active / Inactive Toggle */}
          <Tooltip
            content={
              resume.isActive
                ? "Nonaktifkan CV dari halaman publik"
                : "Aktifkan CV untuk pilihan unduhan publik"
            }
            side="top"
          >
            <div className="shrink-0 pt-0.5">
              <Switch
                checked={resume.isActive}
                onChange={handleToggleActive}
                disabled={isTogglingActive}
                size="sm"
                color="emerald"
              />
            </div>
          </Tooltip>
        </div>

        {/* Description if present */}
        {plainDesc && (
          <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-2 bg-zinc-50 dark:bg-[#121215] p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800/80">
            {plainDesc}
          </p>
        )}

        {/* Bottom Actions */}
        <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            {onPreview ? (
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={() => onPreview(resume)}
                leftIcon={<Eye className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />}
              >
                Pratinjau PDF
              </Button>
            ) : (
              <a
                href={resume.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center font-medium transition-all active:scale-[0.98] select-none text-[11px] px-2.5 py-1 rounded-lg gap-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-[#27272a] dark:hover:bg-[#3f3f46] text-zinc-800 dark:text-[#e4e1e5] border border-zinc-200 dark:border-transparent cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Pratinjau PDF</span>
              </a>
            )}

            <Tooltip content="Edit Informasi Versi CV" side="top">
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={() => onEdit(resume)}
                leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                aria-label="Edit Informasi Versi CV"
              >
                Edit
              </Button>
            </Tooltip>

            <Tooltip content="Hapus Versi CV" side="top">
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={() => setShowConfirmDelete(true)}
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                aria-label="Hapus Versi CV"
              >
                Hapus
              </Button>
            </Tooltip>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {!resume.isPrimary && (
              <Button
                variant="outline"
                size="xs"
                onClick={handleSetPrimary}
                disabled={isSettingPrimary}
                leftIcon={<Star className="w-3.5 h-3.5 text-amber-500" />}
                className="hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                {isSettingPrimary ? "Mengatur..." : "Jadikan Utama"}
              </Button>
            )}

            {onSelect && (
              <div className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-800 flex items-center">
                <AdminTableCheckbox
                  checked={Boolean(isSelected)}
                  onChange={onSelect}
                  aria-label={`Pilih resume: ${resume.title}`}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Local Standard ConfirmDialog */}
      <ConfirmDialog
        isOpen={showConfirmDelete}
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Hapus Versi CV"
        description={
          <span>
            Apakah Anda yakin ingin menghapus berkas <strong>&ldquo;{resume.title}&rdquo;</strong>? Berkas fisik PDF akan dihapus secara permanen dari server.
          </span>
        }
        confirmText="Ya, Hapus CV"
        cancelText="Batal"
        variant="danger"
        isLoading={isDeleting}
      />
    </>
  );
}

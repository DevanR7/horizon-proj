"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Star,
  UploadCloud,
  X,
} from "lucide-react";
import { Alert, Modal, Button, Input, Textarea, Switch, toast } from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { updateResumeAction } from "../actions";
import {
  RESUME_MAX_SIZE_MB,
  formatResumeBytes,
  uploadResumePdfFile,
  validateResumePdfFile,
} from "../lib/resume-file";
import { ResumeItem } from "./ResumeCard";

interface ResumeEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeItem | null;
  onSuccess: () => void;
}

interface ResumeEditValidationForm {
  title: string;
}

const resumeEditValidationSchema: FormValidationSchema<ResumeEditValidationForm> = {
  title: {
    required: "Judul versi CV wajib diisi",
    label: "Judul Versi CV",
    elementId: "resume-edit-title",
  },
};

export function ResumeEditModal({
  isOpen,
  onClose,
  resume,
  onSuccess,
}: ResumeEditModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [versionTag, setVersionTag] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isPrimary, setIsPrimary] = useState(false);
  const [replacementFile, setReplacementFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { errors, validate, clearError, clearAllErrors } =
    useAdminFormValidation(resumeEditValidationSchema, {
      showToastOnInvalid: true,
    });

  const resetReplacementState = () => {
    setReplacementFile(null);
    setFileError(null);
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    clearAllErrors();
    if (resume) {
      setTitle(resume.title);
      setVersionTag(resume.versionTag || "");
      setDescription(resume.description || "");
      setIsActive(resume.isActive);
      setIsPrimary(resume.isPrimary);
    }
  }, [resume, clearAllErrors]);

  const handleClose = () => {
    if (isSaving) return;
    resetReplacementState();
    onClose();
  };

  const handleReplacementValidation = (selectedFile: File) => {
    setFileError(null);
    const validation = validateResumePdfFile(selectedFile);
    if (!validation.valid) {
      setFileError(validation.error);
      toast.error(validation.toastMessage);
      return;
    }
    setReplacementFile(selectedFile);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isSaving) return;
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      handleReplacementValidation(droppedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume) return;

    const isValid = validate({ title });
    if (!isValid) return;

    setIsSaving(true);
    setFileError(null);
    try {
      const formData = new FormData();
      formData.set("title", title.trim());
      formData.set("versionTag", versionTag.trim());
      formData.set("description", description.trim());
      formData.set("isActive", String(isActive));
      formData.set("isPrimary", String(isActive && isPrimary));

      if (replacementFile) {
        const uploaded = await uploadResumePdfFile(replacementFile);
        formData.set("fileUrl", uploaded.url);
        formData.set("fileName", uploaded.fileName);
        formData.set("fileSize", String(uploaded.fileSize));
      }

      const res = await updateResumeAction(resume.id, formData);
      if (res.success) {
        toast.success(
          replacementFile
            ? "Informasi dan berkas PDF CV berhasil diperbarui!"
            : "Informasi versi CV berhasil diperbarui!"
        );
        resetReplacementState();
        onSuccess();
        onClose();
      } else {
        toast.error(res.error || "Gagal memperbarui CV.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan.";
      setFileError(msg);
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const isLocalPath = Boolean(resume?.fileUrl?.startsWith("/uploads/"));

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Informasi & Berkas CV"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 font-sans">
        <AdminFormAlert errors={errors} />

        {/* Current PDF & Optional Replacement Section */}
        <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#121215] flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="min-w-0 flex-1">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 block">
                Berkas PDF CV Saat Ini
              </span>
              {resume && (
                <div className="flex items-center gap-2 flex-wrap mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono truncate max-w-[260px]" title={resume.fileName}>
                    {resume.fileName}
                  </span>
                  <span>•</span>
                  <span className="font-mono">{formatResumeBytes(resume.fileSize)}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                      isLocalPath
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25"
                        : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                    }`}
                  >
                    {isLocalPath ? "Path Lokal" : "Cloud / CDN"}
                  </span>
                </div>
              )}
            </div>

            {resume?.fileUrl && (
              <a
                href={resume.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Lihat Berkas</span>
              </a>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!isSaving) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => {
              if (!isSaving) fileInputRef.current?.click();
            }}
            className={`p-4 rounded-xl border-2 border-dashed transition-all cursor-pointer flex items-center justify-between gap-3 ${
              fileError
                ? "border-rose-500 bg-rose-500/5"
                : isDragging
                ? "border-[#800020] dark:border-[#ffb2b6] bg-[#800020]/5"
                : replacementFile
                ? "border-emerald-500/50 bg-emerald-500/5"
                : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600 bg-white dark:bg-[#18181b]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              disabled={isSaving}
              onChange={(e) => {
                const selected = e.target.files?.[0];
                if (selected) handleReplacementValidation(selected);
              }}
            />

            {replacementFile ? (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                      Pengganti: {replacementFile.name}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 block">
                      {formatResumeBytes(replacementFile.size)} · Siap menggantikan PDF lama saat disimpan
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={isSaving}
                  onClick={(e) => {
                    e.stopPropagation();
                    setReplacementFile(null);
                    setFileError(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  leftIcon={<X className="w-3.5 h-3.5" />}
                  className="text-rose-500 hover:text-rose-600 dark:text-rose-400 shrink-0"
                >
                  Batal Ganti
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0">
                  <UploadCloud className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 block">
                    Ganti / Unggah Ulang File PDF (Opsional)
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                    Pilih atau seret berkas .pdf baru (maks. {RESUME_MAX_SIZE_MB} MB) tanpa mengubah statistik unduhan
                  </span>
                </div>
              </div>
            )}
          </div>

          {fileError && (
            <Alert type="error" onClose={() => setFileError(null)}>
              {fileError}
            </Alert>
          )}
        </div>

        <Input
          id="resume-edit-title"
          label="Judul Versi CV"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            clearError("title");
          }}
          error={errors.title}
          placeholder="e.g. CV ATS - Senior Full-Stack (English)"
          required
        />

        <Input
          label="Tag Versi"
          value={versionTag}
          onChange={(e) => setVersionTag(e.target.value)}
          placeholder="e.g. ATS-Friendly, Kreatif, ID, EN"
        />

        <div className="pt-1 flex flex-col gap-3">
          <div className="p-3 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#121215]">
            <Switch
              checked={isActive}
              onChange={(checked) => {
                setIsActive(checked);
                if (!checked) setIsPrimary(false);
              }}
              color="emerald"
              icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              label="Status Aktif Publik"
              description="Izinkan pengunjung memilih dan mengunduh versi CV ini"
            />
          </div>

          <div className="p-3 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#121215]">
            <Switch
              checked={isPrimary}
              onChange={(checked) => {
                setIsPrimary(checked);
                if (checked) setIsActive(true);
              }}
              color="emerald"
              icon={<Star className="w-4 h-4 text-amber-500 fill-amber-500" />}
              label="Jadikan CV Utama (Primary)"
              description="Ditampilkan paling atas pada daftar pilihan CV aktif"
            />
          </div>
        </div>

        <Textarea
          label="Catatan / Deskripsi"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Catatan peruntukan versi..."
          rows={3}
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200 dark:border-[#27272a]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isSaving}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSaving}
          >
            {isSaving
              ? replacementFile
                ? "Mengunggah & Menyimpan..."
                : "Menyimpan..."
              : "Simpan Perubahan"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

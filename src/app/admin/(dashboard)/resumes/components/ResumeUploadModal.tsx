"use client";

import React, { useState, useRef } from "react";
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  X,
  Star,
} from "lucide-react";
import { Modal, Button, Input, Textarea, Switch, Alert, toast } from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { createResumeAction } from "../actions";

interface ResumeUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ResumeUploadValidationForm {
  file: File | null;
  title: string;
  versionTag: string;
}

const resumeUploadValidationSchema: FormValidationSchema<ResumeUploadValidationForm> = {
  file: {
    custom: (f) => (!f ? "Berkas PDF CV wajib dipilih" : null),
    label: "Berkas PDF CV",
    elementId: "resume-upload-dropzone",
  },
  title: {
    required: "Judul versi CV wajib diisi",
    label: "Judul Versi CV",
    elementId: "resume-upload-title",
  },
  versionTag: {
    required: "Tag / kategori versi wajib diisi",
    label: "Tag Versi",
    elementId: "resume-upload-tag",
  },
};

const MAX_SIZE_MB = 5;
const MAX_BYTES = MAX_SIZE_MB * 1024 * 1024;

export function ResumeUploadModal({
  isOpen,
  onClose,
  onSuccess,
}: ResumeUploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [versionTag, setVersionTag] = useState("ATS-Friendly");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isPrimary, setIsPrimary] = useState(true);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const { errors, validate, clearError, clearAllErrors } =
    useAdminFormValidation(resumeUploadValidationSchema, {
      showToastOnInvalid: true,
    });

  const resetForm = () => {
    setFile(null);
    setTitle("");
    setVersionTag("ATS-Friendly");
    setDescription("");
    setIsActive(true);
    setIsPrimary(true);
    setUploadError(null);
    setIsUploading(false);
    clearAllErrors();
  };

  const handleFileValidation = (selectedFile: File) => {
    setUploadError(null);

    // 1. Check Extension & MIME
    const extension = selectedFile.name.split(".").pop()?.toLowerCase();
    if (extension !== "pdf" || selectedFile.type !== "application/pdf") {
      setUploadError("Format berkas tidak valid. Hanya berkas PDF (.pdf) yang diperbolehkan.");
      toast.error("Format tidak didukung. Harap pilih berkas PDF.");
      return false;
    }

    // 2. Check Size (5MB)
    if (selectedFile.size > MAX_BYTES) {
      setUploadError(`Ukuran berkas (${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB) melebihi batas maksimal ${MAX_SIZE_MB} MB.`);
      toast.error(`Ukuran berkas melebihi batas maksimal ${MAX_SIZE_MB} MB.`);
      return false;
    }

    setFile(selectedFile);
    clearError("file");
    if (!title) {
      // Auto-populate friendly title from filename
      const rawName = selectedFile.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
      const autoTitle = `CV - ${rawName.charAt(0).toUpperCase() + rawName.slice(1)}`;
      setTitle(autoTitle);
      clearError("title");
    }
    return true;
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileValidation(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validate({ file, title, versionTag });
    if (!isValid || !file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      // 1. Upload to secure endpoint with magic bytes inspection
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const uploadRes = await fetch("/api/admin/resumes/upload", {
        method: "POST",
        body: uploadFormData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.success) {
        throw new Error(uploadData.error || "Gagal mengunggah berkas CV.");
      }

      // 2. Save metadata via server action
      const actionFormData = new FormData();
      actionFormData.set("title", title.trim());
      actionFormData.set("fileUrl", uploadData.url);
      actionFormData.set("fileName", uploadData.fileName || file.name);
      actionFormData.set("fileSize", String(uploadData.fileSize || file.size));
      actionFormData.set("versionTag", versionTag.trim());
      actionFormData.set("description", description.trim());
      actionFormData.set("isActive", String(isActive));
      actionFormData.set("isPrimary", String(isActive && isPrimary));

      const actionRes = await createResumeAction(actionFormData);
      if (!actionRes.success) {
        throw new Error(actionRes.error || "Gagal menyimpan data versi CV.");
      }

      toast.success("Berkas CV berhasil diunggah dan diverifikasi!");
      resetForm();
      onSuccess();
      onClose();
    } catch (err: any) {
      setUploadError(err.message || "Terjadi kesalahan saat mengunggah CV.");
      toast.error(err.message || "Gagal mengunggah berkas.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isUploading) {
          resetForm();
          onClose();
        }
      }}
      title="Unggah Versi CV Baru"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 font-sans">
        <AdminFormAlert errors={errors} />

        {/* Security Badge */}
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
            <span className="font-medium">
              Proteksi Keamanan: Maks. 5 MB & Validasi Signature Magic Byte (%PDF-)
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold uppercase bg-emerald-500/20 px-2 py-0.5 rounded">
            Secured
          </span>
        </div>

        {/* Dropzone Area */}
        <div
          id="resume-upload-dropzone"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-6 sm:p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-3 ${
            errors.file
              ? "border-rose-500 bg-rose-500/5 ring-2 ring-rose-500/20"
              : isDragging
              ? "border-[#800020] dark:border-[#ffb2b6] bg-[#800020]/5"
              : file
              ? "border-emerald-500/50 bg-emerald-500/5"
              : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600 bg-zinc-50 dark:bg-[#121215]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileValidation(e.target.files[0]);
              }
            }}
          />

          {file ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-zinc-900 dark:text-white max-w-xs truncate">
                {file.name}
              </span>
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                {(file.size / (1024 * 1024)).toFixed(2)} MB · Dokumen PDF
              </span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                leftIcon={<X className="w-3.5 h-3.5" />}
                className="text-rose-500 hover:text-rose-600 dark:text-rose-400 mt-1"
              >
                Ganti Berkas
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block">
                  Klik untuk memilih atau seret berkas PDF ke sini
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                  Hanya berkas format .pdf dengan ukuran maksimal 5 MB
                </span>
              </div>
            </div>
          )}
        </div>

        {uploadError && (
          <Alert type="error" onClose={() => setUploadError(null)}>
            {uploadError}
          </Alert>
        )}

        {/* Title Input */}
        <Input
          id="resume-upload-title"
          label="Judul Versi CV"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            clearError("title");
          }}
          error={errors.title}
          placeholder="e.g. CV ATS - Senior Full-Stack Developer (English)"
          helperText="Nama identifikasi versi CV untuk referensi Anda di panel admin."
          required
        />

        {/* Version Tag */}
        <Input
          id="resume-upload-tag"
          label="Tag / Kategori Versi"
          value={versionTag}
          onChange={(e) => {
            setVersionTag(e.target.value);
            clearError("versionTag");
          }}
          error={errors.versionTag}
          placeholder="e.g. ATS-Friendly, Kreatif, ID, EN"
          helperText="Label singkat pembeda versi CV saat pengunjung memilih dokumen."
        />

        {/* Visibility & Primary Switches */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
              description="Tampilkan di daftar pilihan unduhan CV publik"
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
              description="Urutan teratas saat memilih versi CV"
            />
          </div>
        </div>

        {/* Description */}
        <Textarea
          label="Deskripsi / Catatan Peruntukan (Opsional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Catatan tambahan mengenai spesialisasi atau perusahaan target untuk versi CV ini..."
          rows={2}
        />

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200 dark:border-[#27272a]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isUploading}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isUploading || !file}
            leftIcon={
              isUploading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <UploadCloud className="w-4 h-4" />
              )
            }
          >
            {isUploading ? "Mengunggah & Memverifikasi..." : "Unggah & Simpan CV"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

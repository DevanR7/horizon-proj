"use client";

import React, { useState, useRef, useCallback } from "react";
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  X,
  RefreshCw,
  Crop,
  CheckCircle2,
  FileCheck,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { ImageCropperModal, CropShape } from "./ImageCropperModal";
import { toast } from "./Toast";

export interface DropzoneProps {
  label?: string;
  helperText?: string;
  error?: string;
  value?: string | null; // URL gambar/dokumen yang sudah tersimpan
  onChange?: (url: string) => void;
  onFileSelect?: (file: File | null) => void;
  uploadFolder?:
    | "avatars"
    | "projects"
    | "skills"
    | "documents"
    | "media"
    | "certificates"
    | "activities";
  accept?: string;
  maxSizeMB?: number;
  disabled?: boolean;
  variant?: "dropzone" | "compact" | "avatar";
  enableCropper?: boolean;
  cropShape?: CropShape;
  cropperTitle?: string;
  className?: string;
  aspectRatioPreview?: "square" | "landscape" | "portrait" | "auto";
}

export function Dropzone({
  label,
  helperText,
  error,
  value,
  onChange,
  onFileSelect,
  uploadFolder,
  accept = "image/png,image/jpeg,image/webp,image/svg+xml",
  maxSizeMB = 10,
  disabled = false,
  variant = "dropzone",
  enableCropper = false,
  cropShape = "rect",
  cropperTitle = "Sesuaikan & Crop Gambar",
  className,
  aspectRatioPreview = "auto",
}: DropzoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(value || null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);

  // Cropper states
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [cropperRawSrc, setCropperRawSrc] = useState<string>("");
  const pendingFileRef = useRef<File | null>(null);

  // Format bytes to readable string
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Perform upload to /api/upload
  const uploadToServer = async (fileOrBlob: File | Blob, originalFileName?: string): Promise<string | null> => {
    if (!uploadFolder) return null;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", fileOrBlob, originalFileName || "upload.png");
      formData.append("folder", uploadFolder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.url) {
        setPreviewUrl(data.url);
        onChange?.(data.url);
        toast.success("Berkas berhasil diunggah!");
        return data.url;
      } else {
        toast.error(data.error || "Gagal mengunggah berkas.");
        return null;
      }
    } catch (err: any) {
      toast.error("Terjadi kesalahan saat mengunggah: " + err.message);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  // Process chosen file
  const handleProcessFile = (file: File) => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast.error(`Ukuran berkas melebihi batas maksimal ${maxSizeMB} MB.`);
      return;
    }

    setFileName(file.name);
    setFileSize(formatBytes(file.size));
    pendingFileRef.current = file;

    const isImage = file.type.startsWith("image/");

    // If cropper is enabled and it's an image (and not an SVG)
    if (enableCropper && isImage && !file.type.includes("svg")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setCropperRawSrc(e.target.result as string);
          setIsCropperOpen(true);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    // Direct process without cropper
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    onFileSelect?.(file);

    if (uploadFolder) {
      uploadToServer(file, file.name);
    }
  };

  // Drag and drop handlers
  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) setIsDragOver(true);
    },
    [disabled]
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      if (disabled) return;

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        handleProcessFile(files[0]);
      }
    },
    [disabled, maxSizeMB, enableCropper]
  );

  // Native input change handler
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  // Handle crop finish
  const handleCropComplete = async (blob: Blob) => {
    const fileObj = new File(
      [blob],
      pendingFileRef.current?.name?.replace(/\.[^/.]+$/, ".png") || "cropped.png",
      { type: "image/png" }
    );
    const localUrl = URL.createObjectURL(blob);
    setPreviewUrl(localUrl);
    onFileSelect?.(fileObj);

    if (uploadFolder) {
      await uploadToServer(blob, fileObj.name);
    }
  };

  // Clear file
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewUrl(null);
    setFileName(null);
    setFileSize(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onChange?.("");
    onFileSelect?.(null);
  };

  // Trigger file picker
  const triggerPick = () => {
    if (!disabled && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  const isImageFile = (urlOrName: string | null) => {
    if (!urlOrName) return false;
    const lower = urlOrName.toLowerCase();
    return (
      lower.endsWith(".png") ||
      lower.endsWith(".jpg") ||
      lower.endsWith(".jpeg") ||
      lower.endsWith(".webp") ||
      lower.endsWith(".svg") ||
      lower.endsWith(".gif") ||
      lower.startsWith("blob:") ||
      lower.startsWith("data:image/")
    );
  };

  const currentIsImage = isImageFile(previewUrl || fileName);

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {/* Label */}
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {label}
          </label>
          {previewUrl && (
            <button
              type="button"
              onClick={handleClear}
              className="text-[11px] text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <X className="w-3 h-3" />
              Hapus Berkas
            </button>
          )}
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        disabled={disabled || isUploading}
        className="hidden"
      />

      {/* Variant 1: Compact Button Style */}
      {variant === "compact" && (
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={triggerPick}
            disabled={disabled || isUploading}
            isLoading={isUploading}
            leftIcon={<UploadCloud className="w-4 h-4" />}
          >
            {previewUrl ? "Ganti Berkas" : "Pilih Berkas..."}
          </Button>

          {previewUrl && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-[#18191c] border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
              {currentIsImage ? (
                <img
                  src={previewUrl}
                  alt="Thumbnail"
                  className="w-5 h-5 object-contain rounded"
                />
              ) : (
                <FileCheck className="w-4 h-4 text-emerald-500" />
              )}
              <span className="truncate max-w-[160px] font-sans text-[11px]">
                {fileName || "Berkas terpilih"}
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="text-zinc-400 hover:text-rose-500 ml-1 p-0.5"
                title="Hapus"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Variant 2: Modern Full Dropzone Area */}
      {variant === "dropzone" && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerPick}
          className={cn(
            "relative group flex flex-col items-center justify-center p-6 sm:p-7 rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden",
            isDragOver
              ? "border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 scale-[0.995]"
              : "border-zinc-300 dark:border-[#27272a] hover:border-zinc-400 dark:hover:border-zinc-700 bg-zinc-50/70 dark:bg-[#0c0d10] hover:bg-zinc-100/60 dark:hover:bg-[#111215]",
            disabled && "opacity-50 cursor-not-allowed",
            error && "border-rose-500/80 bg-rose-50/30 dark:bg-rose-950/10"
          )}
        >
          {/* Uploading overlay */}
          {isUploading && (
            <div className="absolute inset-0 bg-white/80 dark:bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center gap-2 z-20">
              <RefreshCw className="w-6 h-6 animate-spin text-purple-600 dark:text-purple-400" />
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Mengunggah ke server...
              </span>
            </div>
          )}

          {previewUrl ? (
            /* PREVIEW STATE */
            <div className="flex flex-col items-center gap-3 w-full">
              {currentIsImage ? (
                <div
                  className={cn(
                    "relative rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800/80 shadow-md flex items-center justify-center bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] bg-[size:10px_10px]",
                    aspectRatioPreview === "landscape" && "w-full max-w-xs h-36",
                    aspectRatioPreview === "portrait" && "w-32 h-44",
                    aspectRatioPreview === "square" && "w-28 h-28",
                    aspectRatioPreview === "auto" && "max-h-40 w-auto p-2"
                  )}
                >
                  <img
                    src={previewUrl}
                    alt="Preview File"
                    className="max-h-full max-w-full object-contain filter drop-shadow-sm"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <span className="text-[11px] font-medium text-white px-2 py-1 rounded bg-black/60 backdrop-blur-xs">
                      Klik untuk Ganti
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#16171b] border border-zinc-200 dark:border-zinc-800 shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate max-w-[220px]">
                      {fileName || "Dokumen / File Terlampir"}
                    </p>
                    {fileSize && (
                      <p className="text-[10px] text-zinc-500 font-geist font-medium">{fileSize}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 mt-1">
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Berkas siap digunakan
                </span>
                <span className="text-zinc-400">•</span>
                <button
                  type="button"
                  onClick={triggerPick}
                  className="text-[11px] text-purple-600 dark:text-purple-400 hover:underline font-medium"
                >
                  Ganti
                </button>
              </div>
            </div>
          ) : (
            /* EMPTY DROPZONE STATE */
            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-[#18191c] border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:scale-110 transition-all shadow-xs">
                <UploadCloud className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Tarik &amp; lepas berkas ke sini, atau{" "}
                  <span className="text-purple-600 dark:text-purple-400 hover:underline">
                    telusuri dari perangkat
                  </span>
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Format: {accept.replace(/image\//g, "").toUpperCase()} (Maks. {maxSizeMB} MB)
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Helper text or Error */}
      {error ? (
        <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </p>
      ) : helperText ? (
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
          {helperText}
        </p>
      ) : null}

      {/* Image Cropper Modal Integration */}
      {enableCropper && (
        <ImageCropperModal
          isOpen={isCropperOpen}
          imageSrc={cropperRawSrc}
          onClose={() => setIsCropperOpen(false)}
          onCropComplete={handleCropComplete}
          cropShape={cropShape}
          title={cropperTitle}
        />
      )}
    </div>
  );
}

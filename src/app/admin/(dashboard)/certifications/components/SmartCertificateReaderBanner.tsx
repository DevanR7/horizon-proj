"use client";

import React, { useState, useRef } from "react";
import {
  Sparkles,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Eye,
  Sliders,
  X,
  FileCheck,
  ChevronDown,
  ChevronUp,
  Cpu,
  Key,
} from "lucide-react";
import { Button, Input, Tooltip, toast } from "@/components/ui";
import { useCertificateReader } from "@/lib/certificate-reader/useCertificateReader";
import { ExtractedCertificateData } from "@/lib/certificate-reader/types";

interface SmartCertificateReaderBannerProps {
  onDataExtracted: (data: ExtractedCertificateData, fileUrl?: string) => void;
  currentFileUrl?: string;
}

export function SmartCertificateReaderBanner({
  onDataExtracted,
  currentFileUrl,
}: SmartCertificateReaderBannerProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("horizon_gemini_api_key") || "";
    }
    return "";
  });
  const [isDragging, setIsDragging] = useState(false);
  const [lastUploadedName, setLastUploadedName] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isReading, progress, result, error, readDocument, resetReader } =
    useCertificateReader();

  const handleSaveApiKey = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("horizon_gemini_api_key", customApiKey.trim());
      toast.success("Pengaturan API Key Gemini berhasil disimpan!");
      setIsConfigOpen(false);
    }
  };

  const processFile = async (file: File) => {
    setLastUploadedName(file.name);

    // 1. Upload to server first so we have the fileUrl
    let uploadedFileUrl: string | undefined;
    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);
      uploadFormData.append("folder", "certificates");

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      if (uploadRes.ok) {
        const uploadData = await uploadRes.json();
        if (uploadData.success && uploadData.url) {
          uploadedFileUrl = uploadData.url;
        }
      }
    } catch (uploadErr) {
      console.warn("Auto-uploading certificate file failed:", uploadErr);
    }

    // 2. Run OCR & AI reader
    const extracted = await readDocument(file, {
      apiKey: customApiKey || undefined,
    });

    if (extracted) {
      if (uploadedFileUrl) {
        extracted.fileUrl = uploadedFileUrl;
      }
      onDataExtracted(extracted, uploadedFileUrl);
      toast.success(
        "Berkas sertifikat berhasil dibaca! Data telah diisikan ke formulir.",
        {
          duration: 5000,
        }
      );
    } else {
      toast.error(error || "Gagal mengekstrak data dari dokumen sertifikat.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      processFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#800020]/20 bg-gradient-to-br from-[#800020]/[0.07] via-rose-500/[0.03] to-zinc-900/5 dark:to-zinc-950/40 p-4 sm:p-5 backdrop-blur-md transition-all duration-300 shadow-sm">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] border border-[#800020]/20 shadow-inner">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white tracking-tight">
                Smart Certificate Reader
              </h2>
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded-md bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] border border-[#800020]/20">
                Auto-Fill
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Unggah gambar/PDF (termasuk hasil scan & foto) untuk mengisi formulir secara otomatis.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Config Key */}
          <Tooltip content="Pengaturan AI Vision" side="top">
            <button
              type="button"
              onClick={() => setIsConfigOpen((v) => !v)}
              aria-label="Pengaturan AI Vision"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </Tooltip>

          {/* Minimize / Expand Toggle */}
          <Tooltip content={isExpanded ? "Sembunyikan Panel" : "Buka Panel"} side="top">
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label={isExpanded ? "Sembunyikan Panel" : "Buka Panel"}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Config Drawer for Optional Gemini Key */}
      {isConfigOpen && (
        <div className="mt-4 pt-3.5 border-t border-[#800020]/15 relative z-10 flex flex-col gap-2.5 bg-white/40 dark:bg-black/20 p-3.5 rounded-xl border border-zinc-200/60 dark:border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              <Key className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
              <span>Pengaturan Google Gemini API Key (Opsional)</span>
            </div>
            <button
              type="button"
              onClick={() => setIsConfigOpen(false)}
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Secara default, Horizon menyertakan sistem OCR lokal & parser PDF bawaan (100% gratis & offline). Jika Anda memasukkan Gemini API Key, akurasi pembacaan dokumen akan didukung langsung oleh model multimodal Gemini Vision.
          </p>
          <div className="flex gap-2">
            <Input
              type="password"
              placeholder="Masukkan AIzaSy... (Opsional)"
              value={customApiKey}
              onChange={(e) => setCustomApiKey(e.target.value)}
              className="text-xs h-9"
            />
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={handleSaveApiKey}
              className="shrink-0 text-xs"
            >
              Simpan Key
            </Button>
          </div>
        </div>
      )}

      {/* Expanded Main Drop & Status Area */}
      {isExpanded && (
        <div className="mt-4 relative z-10 flex flex-col gap-3">
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Drag & Drop Zone */}
          {!isReading && !result && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`group relative flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border-2 border-dashed transition-all cursor-pointer ${
                isDragging
                  ? "border-[#800020] bg-[#800020]/10 scale-[0.99]"
                  : "border-[#800020]/30 hover:border-[#800020]/60 bg-white/50 dark:bg-black/20 hover:bg-[#800020]/[0.04]"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Klik untuk memilih berkas atau seret ke sini
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Mendukung PDF resmi, hasil scan dokumen, foto kamera sertifikat, JPG, PNG (Maks 25 MB)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-medium text-[#800020] dark:text-[#ffb2b6] bg-[#800020]/10 px-3 py-1.5 rounded-lg border border-[#800020]/20 group-hover:bg-[#800020]/20 transition-colors">
                  Pindai & Ekstrak Data
                </span>
              </div>
            </div>
          )}

          {/* Reading / Scanning Active Progress Indicator */}
          {isReading && (
            <div className="p-4 rounded-xl border border-[#800020]/30 bg-[#800020]/[0.05] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <RefreshCw className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6] animate-spin" />
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {progress.message || "Sedang memindai dan membaca dokumen sertifikat..."}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-[#800020] dark:text-[#ffb2b6]">
                  {progress.percent}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#800020] to-[#b32d44] transition-all duration-300 rounded-full"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>

              <p className="text-[11px] text-zinc-400 italic">
                Tips: Sistem mengenali judul sertifikasi, nama penerbit, tanggal terbit, masa berlaku, nomor kredensial, tautan verifikasi, dan keahlian secara otomatis.
              </p>
            </div>
          )}

          {/* Successfully Extracted Summary Card */}
          {!isReading && result && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-emerald-500/20">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                    Sertifikat Berhasil Dibaca ({result.sourceEngine === "gemini" ? "AI Vision" : result.sourceEngine === "pdf_text" ? "Digital PDF" : "AI OCR Scan"})
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-mono font-semibold">
                    Akurasi ~{result.confidence}%
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Pindai Berkas Lain</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetReader}
                    className="text-[11px] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Detected field pills preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-white/60 dark:bg-black/30 border border-zinc-200/50 dark:border-white/5">
                  <span className="text-[10px] text-zinc-400 block font-medium">Nama Sertifikasi:</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {result.name || "-"}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-white/60 dark:bg-black/30 border border-zinc-200/50 dark:border-white/5">
                  <span className="text-[10px] text-zinc-400 block font-medium">Penerbit:</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {result.issuer || "-"}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-white/60 dark:bg-black/30 border border-zinc-200/50 dark:border-white/5">
                  <span className="text-[10px] text-zinc-400 block font-medium">Nomor Kredensial:</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 font-mono line-clamp-1">
                    {result.credentialId || "(Tidak tertera)"}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-white/60 dark:bg-black/30 border border-zinc-200/50 dark:border-white/5">
                  <span className="text-[10px] text-zinc-400 block font-medium">Tanggal Terbit:</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 font-mono">
                    {result.issueDate || "-"}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-white/60 dark:bg-black/30 border border-zinc-200/50 dark:border-white/5">
                  <span className="text-[10px] text-zinc-400 block font-medium">Masa Berlaku:</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {result.doesNotExpire ? "Seumur Hidup" : result.expiryDate || "-"}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-white/60 dark:bg-black/30 border border-zinc-200/50 dark:border-white/5">
                  <span className="text-[10px] text-zinc-400 block font-medium">Kategori:</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {result.category || "-"}
                  </span>
                </div>
              </div>

              {/* Informational banner note: Not yet submitted! */}
              <div className="flex items-start gap-2 pt-1 text-[11px] text-emerald-800 dark:text-emerald-300">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  <strong>Data telah diisikan ke formulir di bawah.</strong> Formulir belum tersubmit otomatis agar Anda dapat meninjau, mengedit, atau menambahkan detail sebelum menekan tombol Simpan di bawah.
                </span>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {error && !isReading && (
            <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/[0.08] flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-300">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                Coba Lagi
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

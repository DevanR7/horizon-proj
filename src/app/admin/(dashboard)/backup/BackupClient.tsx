"use client";

import React, { useState, useTransition, useRef } from "react";
import {
  Download,
  Upload,
  Database,
  ShieldCheck,
  FileJson,
  Layers,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { Button, Badge, toast } from "@/components/ui";
import { AdminPageHeader, AdminTableCheckbox } from "@/components/admin";
import { EntityCounts, BackupDataPayload } from "./types";
import { exportPortfolioDataAction } from "./actions";
import { BackupEntitySummary } from "./components/BackupEntitySummary";
import { BackupRestoreModal } from "./components/BackupRestoreModal";
import { useRouter } from "next/navigation";

interface BackupClientProps {
  initialCounts: EntityCounts;
}

export function BackupClient({ initialCounts }: BackupClientProps) {
  const router = useRouter();
  const [counts, setCounts] = useState<EntityCounts>(initialCounts);
  const [isExporting, startExportTransition] = useTransition();

  // Export selection state
  const availableEntities = [
    { id: "projects", label: "Proyek & Gambar" },
    { id: "experiences", label: "Pengalaman Kerja" },
    { id: "certifications", label: "Sertifikasi & Lisensi" },
    { id: "skills", label: "Teknologi & Keahlian" },
    { id: "metrics", label: "Metrik Pencapaian" },
    { id: "activities", label: "Aktivitas & Organisasi" },
    { id: "partners", label: "Klien & Partner" },
    { id: "pillars", label: "Pilar & Kapabilitas" },
    { id: "processSteps", label: "Tahapan Metodologi" },
    { id: "faqs", label: "FAQ & Tanya Jawab" },
    { id: "exploreCards", label: "Kartu Bento Beranda" },
    { id: "resumes", label: "Versi CV & Resume" },
    { id: "profile", label: "Biodata & Pengaturan Profil" },
    { id: "pageHeaders", label: "Judul Halaman Publik" },
    { id: "messages", label: "Pesan Masuk Pengunjung" },
  ];

  const [selectedExportEntities, setSelectedExportEntities] = useState<string[]>(
    availableEntities.map((e) => e.id)
  );

  // Restore Modal State
  const [restorePayload, setRestorePayload] = useState<BackupDataPayload | null>(null);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Toggle single entity
  const toggleEntity = (id: string) => {
    setSelectedExportEntities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle select all
  const toggleSelectAll = () => {
    if (selectedExportEntities.length === availableEntities.length) {
      setSelectedExportEntities([]);
    } else {
      setSelectedExportEntities(availableEntities.map((e) => e.id));
    }
  };

  // Execute JSON Export
  const handleExport = () => {
    if (selectedExportEntities.length === 0) {
      toast.error("Pilih minimal satu entitas data untuk diekspor.");
      return;
    }

    startExportTransition(async () => {
      const res = await exportPortfolioDataAction(selectedExportEntities);
      if (res.success && res.backupPayload) {
        const jsonString = JSON.stringify(res.backupPayload, null, 2);
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = res.filename || `horizon-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Snapshot basis data berhasil diunduh.");
      } else {
        toast.error(res.error || "Gagal membuat berkas cadangan.");
      }
    });
  };

  // Handle Upload File Parse
  const processUploadedFile = (file: File) => {
    if (!file.name.endsWith(".json")) {
      toast.error("Format berkas harus berupa file JSON (.json).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content) as BackupDataPayload;

        if (!parsed || !parsed.data) {
          toast.error("Format berkas tidak valid: Objek data cadangan tidak ditemukan.");
          return;
        }

        setRestorePayload(parsed);
        setIsRestoreModalOpen(true);
      } catch (err: any) {
        toast.error("Gagal membaca berkas JSON: Format data rusak atau tidak valid.");
      }
    };
    reader.readAsText(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-20 font-sans">
      {/* 1. Header Toolbar */}
      <AdminPageHeader
        category="Sistem & Basis Data"
        badgeText="Disaster Recovery & Snapshots"
        title="Cadangan & Pemulihan Data"
        subtitle="Ekspor snapshot lengkap seluruh data portofolio ke format JSON dan pulihkan kembali kapan saja."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.refresh()}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Segarkan Metrik
          </Button>
        }
      />

      {/* 2. Matrix of Current Records in Database */}
      <BackupEntitySummary counts={counts} />

      {/* 3. Action Panels (Export & Import) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Panel 1: Export Snapshot (7 Cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#151518] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 border border-[#800020]/20">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold font-geist text-zinc-900 dark:text-white">
                  Ekspor Snapshot Portofolio
                </h3>
                <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5">
                  Unduh seluruh konten ke berkas JSON mandiri untuk arsip aman.
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={toggleSelectAll}
            >
              {selectedExportEntities.length === availableEntities.length
                ? "Batal Semua"
                : "Pilih Semua"}
            </Button>
          </div>

          {/* Entity Checkbox Grid */}
          <div className="space-y-2">
            <span className="text-xs font-bold font-geist text-zinc-700 dark:text-zinc-300 block">
              Pilih Entitas yang Akan Disertakan:
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 p-3 rounded-xl bg-zinc-50/60 dark:bg-[#18181b]/60 border border-zinc-200/70 dark:border-zinc-800">
              {availableEntities.map((item) => {
                const isSelected = selectedExportEntities.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer text-xs font-geist transition-colors select-none ${
                      isSelected
                        ? "bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] font-medium"
                        : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50"
                    }`}
                  >
                    <AdminTableCheckbox
                      checked={isSelected}
                      onChange={() => toggleEntity(item.id)}
                      ariaLabel={`Pilih entitas ${item.label}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Privacy & Security Note */}
          <div className="p-3.5 rounded-xl bg-zinc-100/70 dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <strong className="text-zinc-900 dark:text-white">Perlindungan Kredensial:</strong>{" "}
              Kata sandi admin, secret token 2FA, dan sesi aktif secara otomatis dikecualikan dari snapshot cadangan demi kepatuhan keamanan.
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleExport}
            disabled={selectedExportEntities.length === 0 || isExporting}
            className="w-full justify-center shadow-xs"
            leftIcon={<Download className={`w-4 h-4 ${isExporting ? "animate-bounce" : ""}`} />}
          >
            {isExporting ? "Menyiapkan Berkas JSON..." : `Unduh Snapshot (${selectedExportEntities.length} Entitas)`}
          </Button>
        </div>

        {/* Panel 2: Restore & Import (5 Cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#151518] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold font-geist text-zinc-900 dark:text-white">
                Pemulihan Basis Data
              </h3>
              <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5">
                Unggah berkas snapshot untuk memulihkan konten portofolio.
              </p>
            </div>
          </div>

          {/* Drag & Drop Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
              isDragging
                ? "border-sky-500 bg-sky-500/5 dark:bg-sky-500/10 scale-[0.99]"
                : "border-zinc-200 dark:border-[#27272a] hover:border-zinc-400 dark:hover:border-zinc-600 bg-zinc-50/50 dark:bg-[#18181b]/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#202025] border border-zinc-200/80 dark:border-[#2a2b30] flex items-center justify-center text-zinc-500 mb-3 shadow-xs">
              <FileJson className="w-6 h-6 text-sky-600 dark:text-sky-400" />
            </div>

            <span className="font-bold font-geist text-zinc-900 dark:text-white text-xs sm:text-sm">
              Klik atau Seret Berkas JSON ke Sini
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs leading-relaxed">
              Format yang didukung: <code className="font-mono text-zinc-700 dark:text-zinc-300">.json</code> snapshot Horizon CMS.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-300 text-xs flex items-start gap-2.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">Transaksi Atomik Terproteksi:</strong> Seluruh pemulihan dijalankan dalam satu transaksi database tunggal. Jika terjadi anomali berkas, seluruh proses dibatalkan otomatis (*rollback*).
            </div>
          </div>
        </div>
      </div>

      {/* Restore Preview Modal */}
      {isRestoreModalOpen && (
        <BackupRestoreModal
          isOpen={isRestoreModalOpen}
          onClose={() => {
            setIsRestoreModalOpen(false);
            setRestorePayload(null);
          }}
          payload={restorePayload}
          onSuccess={() => {
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

"use client";

import React, { useState, useTransition } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  FileCheck,
  Calendar,
  User,
  Layers,
} from "lucide-react";
import { Modal, Button, Badge, Input, toast } from "@/components/ui";
import { BackupDataPayload, RestoreMode } from "../types";
import { restorePortfolioDataAction } from "../actions";

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  payload: BackupDataPayload | null;
  onSuccess: (message: string) => void;
}

export function BackupRestoreModal({
  isOpen,
  onClose,
  payload,
  onSuccess,
}: BackupRestoreModalProps) {
  const [mode, setMode] = useState<RestoreMode>("merge");
  const [confirmText, setConfirmText] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!payload) return null;

  const totalRecords = Object.values(payload.summary || {}).reduce(
    (a, b) => (a || 0) + (b || 0),
    0
  );

  const canExecute = mode === "merge" || confirmText.trim().toUpperCase() === "RESTORE";

  const handleExecuteRestore = () => {
    if (!canExecute || isPending) return;

    startTransition(async () => {
      const res = await restorePortfolioDataAction({
        payload,
        mode,
      });

      if (res.success) {
        toast.success(res.message || "Pemulihan basis data portofolio berhasil!");
        onSuccess(res.message || "Pemulihan berhasil!");
        onClose();
      } else {
        toast.error(res.error || "Gagal memulihkan basis data.");
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isPending ? () => {} : onClose}
      title="Pratinjau & Konfirmasi Pemulihan Data"
      className="max-w-2xl"
    >
      <div className="space-y-5 text-xs font-sans">
        {/* 1. File Metadata Banner */}
        <div className="p-4 rounded-xl bg-[#800020]/10 border border-[#800020]/20 text-[#800020] dark:text-[#ffb2b6] space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              <span className="font-bold font-geist text-sm">
                Berkas Cadangan Snapshot Terverifikasi
              </span>
            </div>
            <Badge variant="burgundy" size="sm">
              v{payload.version}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
            <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span>Dibuat: {new Date(payload.exportedAt).toLocaleString("id-ID")}</span>
            </div>
            <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300">
              <User className="w-3.5 h-3.5 text-zinc-400" />
              <span className="truncate">Oleh: {payload.exportedBy}</span>
            </div>
          </div>
        </div>

        {/* 2. Detected Records Matrix */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-zinc-500" />
              Rekor Ditemukan dalam Snapshot ({totalRecords} Total)
            </span>
          </div>

          <div className="max-h-40 overflow-y-auto rounded-xl border border-zinc-200/80 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#18181b]/50 p-3 divide-y divide-zinc-200/50 dark:divide-zinc-800">
            {Object.entries(payload.summary || {}).map(([key, count]) => {
              if (!count || count === 0) return null;
              return (
                <div key={key} className="py-1.5 flex items-center justify-between">
                  <span className="capitalize text-zinc-700 dark:text-zinc-300 font-medium">
                    {key}
                  </span>
                  <Badge variant="zinc" size="sm" className="font-mono">
                    {count} rekor
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Restore Mode Strategy */}
        <div className="space-y-3 pt-2 border-t border-zinc-100 dark:border-[#27272a]">
          <span className="font-bold font-geist text-zinc-900 dark:text-white block">
            Pilih Strategi Pemulihan (Restore Mode):
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Mode: Merge */}
            <label
              className={`p-3.5 rounded-xl border cursor-pointer flex flex-col justify-between gap-2 transition-all ${
                mode === "merge"
                  ? "border-[#800020] dark:border-[#ffb2b6] bg-rose-50/50 dark:bg-[#6b081e]/20 shadow-xs"
                  : "border-zinc-200 dark:border-[#27272a] hover:bg-zinc-50 dark:hover:bg-[#18181b]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <input
                  type="radio"
                  name="restoreMode"
                  checked={mode === "merge"}
                  onChange={() => setMode("merge")}
                  className="mt-0.5 text-[#800020] focus:ring-[#800020] accent-[#800020]"
                />
                <div className="space-y-1">
                  <span className="font-bold text-zinc-900 dark:text-white block">
                    Gabungkan (Merge & Append)
                  </span>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Menambahkan rekor baru dan memperbarui data profil tanpa menghapus konten yang sudah ada.
                  </p>
                </div>
              </div>
            </label>

            {/* Mode: Replace */}
            <label
              className={`p-3.5 rounded-xl border cursor-pointer flex flex-col justify-between gap-2 transition-all ${
                mode === "replace"
                  ? "border-rose-500 bg-rose-500/5 dark:bg-rose-500/10 shadow-xs"
                  : "border-zinc-200 dark:border-[#27272a] hover:bg-zinc-50 dark:hover:bg-[#18181b]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <input
                  type="radio"
                  name="restoreMode"
                  checked={mode === "replace"}
                  onChange={() => setMode("replace")}
                  className="mt-0.5 text-rose-600 focus:ring-rose-500 accent-rose-600"
                />
                <div className="space-y-1">
                  <span className="font-bold text-rose-600 dark:text-rose-400 block">
                    Timpa Bersih (Clean Replace)
                  </span>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Hapus data portofolio aktif yang ada saat ini dan ganti seluruhnya dengan snapshot ini.
                  </p>
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* 4. Safety Guard if Replace Selected */}
        {mode === "replace" && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-800 dark:text-rose-300 space-y-2 animate-fadeIn">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-bold font-geist">Perhatian: Tindakan Ini Destruktif</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Seluruh data proyek, sertifikat, dan pengalaman aktif saat ini akan dihapus permanen.
              Ketik kata <strong className="font-mono underline">RESTORE</strong> pada input di bawah untuk membuka kunci:
            </p>
            <Input
              placeholder='Ketik "RESTORE" untuk konfirmasi...'
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="font-mono text-center uppercase tracking-widest text-xs"
            />
          </div>
        )}

        {/* 5. Footer Buttons */}
        <div className="pt-4 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isPending}
          >
            Batal
          </Button>

          <Button
            type="button"
            variant={mode === "replace" ? "danger" : "primary"}
            size="sm"
            onClick={handleExecuteRestore}
            disabled={!canExecute || isPending}
            leftIcon={<RotateCcw className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`} />}
          >
            {isPending ? "Memulihkan Data..." : "Eksekusi Pemulihan"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

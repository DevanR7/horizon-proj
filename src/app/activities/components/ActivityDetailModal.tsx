"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  FileText,
  Download,
  ExternalLink,
} from "lucide-react";
import {
  type PublicActivityItem,
  formatDateRange,
  formatDuration,
  isRichText,
} from "../types";

export interface ActivityDetailModalProps {
  previewActivity: PublicActivityItem | null;
  onClose: () => void;
  isId: boolean;
}

export function ActivityDetailModal({
  previewActivity,
  onClose,
  isId,
}: ActivityDetailModalProps) {
  return (
    <AnimatePresence>
      {previewActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 dark:bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-2xl bg-white dark:bg-[#181615] rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-200 dark:border-[#2E2A27] z-10 max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-stone-200/80 dark:border-[#2E2A27]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
                    {previewActivity.organization}
                  </span>
                  {previewActivity.isCurrent && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-semibold flex items-center gap-1 border border-emerald-200 dark:border-emerald-800/40">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {isId ? "Aktif" : "Active"}
                    </span>
                  )}
                </div>
                <h3 className="font-geist text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                  {previewActivity.title}
                </h3>
                {previewActivity.role && (
                  <p className="font-serif italic text-sm text-stone-500 dark:text-stone-400 mt-0.5">
                    {previewActivity.role}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-stone-100 dark:bg-[#252220] flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-b border-stone-200/80 dark:border-[#2E2A27] text-xs font-mono">
              <div>
                <span className="text-stone-400 block uppercase tracking-wider text-[10px]">
                  {isId ? "Periode Waktu" : "Period"}
                </span>
                <span className="text-stone-900 dark:text-white font-semibold mt-0.5 block">
                  {formatDateRange(
                    previewActivity.startDate,
                    previewActivity.endDate,
                    previewActivity.isCurrent,
                    isId
                  )}
                </span>
              </div>

              <div>
                <span className="text-stone-400 block uppercase tracking-wider text-[10px]">
                  {isId ? "Durasi" : "Duration"}
                </span>
                <span className="text-stone-900 dark:text-white font-semibold mt-0.5 block">
                  {formatDuration(
                    previewActivity.startDate,
                    previewActivity.endDate,
                    previewActivity.isCurrent,
                    isId
                  ) || "-"}
                </span>
              </div>

              <div>
                <span className="text-stone-400 block uppercase tracking-wider text-[10px]">
                  {isId ? "Lokasi" : "Location"}
                </span>
                <span className="text-stone-900 dark:text-white font-semibold mt-0.5 block">
                  {previewActivity.location || "-"}
                </span>
              </div>
            </div>

            {/* Description */}
            {previewActivity.description && (
              <div className="my-5">
                <h5 className="font-mono text-xs uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-1.5 font-semibold">
                  {isId ? "Deskripsi & Tanggung Jawab" : "Description & Responsibilities"}
                </h5>
                {isRichText(previewActivity.description) ? (
                  <div
                    className="rich-text-content text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed font-sans space-y-2.5 bg-stone-100/60 dark:bg-[#1f1c1a]/60 p-4 rounded-2xl border border-stone-200/80 dark:border-[#2E2A27]"
                    dangerouslySetInnerHTML={{ __html: previewActivity.description }}
                  />
                ) : (
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed whitespace-pre-line bg-stone-100/60 dark:bg-[#1f1c1a]/60 p-4 rounded-2xl border border-stone-200/80 dark:border-[#2E2A27]">
                    {previewActivity.description}
                  </p>
                )}
              </div>
            )}

            {/* Skills */}
            {previewActivity.skills && (
              <div className="my-5">
                <h5 className="font-mono text-xs uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2">
                  {isId ? "Keahlian & Fokus Bidang" : "Skills & Competencies"}
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {previewActivity.skills.split(",").map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-[#201d1b] border border-stone-200 dark:border-[#2E2A27] text-xs font-mono text-stone-700 dark:text-stone-300"
                    >
                      {s.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Attachment Preview (if any) */}
            {previewActivity.attachmentUrl && (
              <div className="my-4 p-4 rounded-xl bg-stone-50 dark:bg-[#201d1b] border border-stone-200 dark:border-[#2E2A27] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#C29B72]" />
                  <span className="text-xs font-mono text-stone-700 dark:text-stone-300">
                    {previewActivity.attachmentName || (isId ? "Berkas Bukti Kegiatan" : "Activity Attachment")}
                  </span>
                </div>
                <a
                  href={previewActivity.attachmentUrl}
                  download
                  className="px-3 py-1.5 rounded-lg bg-[#C29B72]/20 text-[#8f663c] dark:text-[#e9bf93] text-xs font-medium flex items-center gap-1.5 hover:bg-[#C29B72]/30 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isId ? "Unduh" : "Download"}</span>
                </a>
              </div>
            )}

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-stone-200/80 dark:border-[#2E2A27] mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white cursor-pointer"
              >
                {isId ? "Tutup" : "Close"}
              </button>
              {previewActivity.linkUrl && (
                <a
                  href={previewActivity.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-[#C29B72]/20 cursor-pointer"
                >
                  <span>{isId ? "Buka Publikasi" : "Open Documentation"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

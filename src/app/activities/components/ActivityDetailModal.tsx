"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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
import { sanitizeHtml } from "@/lib/sanitize";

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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body & document scroll and handle Escape key
  useEffect(() => {
    if (!previewActivity) return;

    const originalOverflow = document.body.style.overflow;
    const originalDocOverflow = document.documentElement.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.style.overflow = originalDocOverflow;
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewActivity, onClose]);

  if (!mounted) return null;

  const modalNode = (
    <AnimatePresence>
      {previewActivity && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 overflow-hidden pointer-events-none"
        >
          {/* Backdrop with blur - pins to full viewport */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md pointer-events-auto"
          />

          {/* Modal Container with Fixed Height Bounds and Scrollable Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", damping: 28, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto relative w-full max-w-2xl max-h-[90vh] md:max-h-[85vh] flex flex-col rounded-3xl bg-[#fcfaf6] dark:bg-[#181615] shadow-2xl border border-stone-200 dark:border-[#2E2A27] overflow-hidden z-10"
          >
            {/* 1. STICKY MODAL HEADER */}
            <div className="flex items-start justify-between px-6 sm:px-8 py-4 sm:py-5 border-b border-stone-200/80 dark:border-[#2E2A27] bg-[#fcfaf6]/95 dark:bg-[#181615]/95 backdrop-blur-md shrink-0">
              <div className="pr-4 min-w-0">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="font-geist text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
                    {previewActivity.organization}
                  </span>
                  {previewActivity.isCurrent && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-semibold flex items-center gap-1.5 border border-emerald-200 dark:border-emerald-800/40">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {isId ? "Aktif" : "Active"}
                    </span>
                  )}
                </div>
                <h3 className="font-geist text-lg sm:text-2xl font-bold text-stone-900 dark:text-white truncate">
                  {previewActivity.title}
                </h3>
                {previewActivity.role && (
                  <p className="font-serif italic text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">
                    {previewActivity.role}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={isId ? "Tutup" : "Close"}
                className="w-8 h-8 rounded-full bg-stone-200/70 hover:bg-stone-300 dark:bg-[#252220] dark:hover:bg-[#322d2b] flex items-center justify-center text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2. SCROLLABLE MODAL BODY */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 sm:px-8 py-5 space-y-6 text-xs text-left min-h-0">
              {/* Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-4 border-b border-stone-200/80 dark:border-[#2E2A27] text-xs font-mono">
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
                  <span className="text-stone-900 dark:text-white font-semibold mt-0.5 block truncate">
                    {previewActivity.location || "-"}
                  </span>
                </div>
              </div>

              {/* Description */}
              {previewActivity.description && (
                <div>
                  <h4 className="font-geist text-xs uppercase tracking-wider text-[#8f663c] dark:text-[#e9bf93] mb-2 font-bold">
                    {isId ? "Deskripsi & Tanggung Jawab" : "Description & Scope"}
                  </h4>
                  {isRichText(previewActivity.description) ? (
                    <div
                      className="rich-text-content text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed font-sans space-y-2.5 bg-stone-100/60 dark:bg-[#1f1c1a]/60 p-4 rounded-2xl border border-stone-200/80 dark:border-[#2E2A27]"
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(previewActivity.description) }}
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
                <div>
                  <h4 className="font-geist text-xs uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2 font-semibold">
                    {isId ? "Keahlian & Fokus Bidang" : "Skills & Focus Areas"}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {previewActivity.skills.split(",").map((s, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full bg-white dark:bg-[#201d1b] border border-stone-200 dark:border-[#2E2A27] text-xs font-mono text-stone-700 dark:text-stone-300 shadow-2xs"
                      >
                        {s.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Attachment Preview (if any) */}
              {previewActivity.attachmentUrl && (
                <div className="p-4 rounded-2xl bg-stone-100/60 dark:bg-[#201d1b] border border-stone-200 dark:border-[#2E2A27] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#C29B72]/15 text-[#8f663c] dark:text-[#e9bf93] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono text-stone-700 dark:text-stone-300 truncate">
                      {previewActivity.attachmentName || (isId ? "Berkas Bukti Kegiatan" : "Activity Attachment")}
                    </span>
                  </div>
                  <a
                    href={previewActivity.attachmentUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-[#C29B72]/20 hover:bg-[#C29B72]/30 text-[#8f663c] dark:text-[#e9bf93] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isId ? "Unduh" : "Download"}</span>
                  </a>
                </div>
              )}
            </div>

            {/* 3. STICKY MODAL FOOTER */}
            <div className="flex flex-wrap items-center justify-end gap-3 px-6 sm:px-8 py-3.5 sm:py-4 border-t border-stone-200/80 dark:border-[#2E2A27] bg-[#fcfaf6]/95 dark:bg-[#181615]/95 backdrop-blur-md shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white cursor-pointer transition-colors"
              >
                {isId ? "Tutup" : "Close"}
              </button>

              {previewActivity.linkUrl && (
                <a
                  href={previewActivity.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-[#C29B72]/20 cursor-pointer transition-colors"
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

  return createPortal(modalNode, document.body);
}

export default ActivityDetailModal;

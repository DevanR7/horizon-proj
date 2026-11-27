"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  FileText,
  Download,
  ExternalLink,
  Calendar,
  Building2,
  MapPin,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  type PublicActivityItem,
  formatDateRange,
  formatDuration,
  isRichText,
  parseDescriptionBullets,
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

  const bullets = previewActivity?.description
    ? parseDescriptionBullets(previewActivity.description)
    : [];

  const modalNode = (
    <AnimatePresence>
      {previewActivity && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-modal-title"
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 overflow-hidden pointer-events-none"
        >
          {/* Backdrop with blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto motion-reduce:transition-none"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", damping: 28, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto relative w-full max-w-2xl max-h-[90vh] md:max-h-[85vh] flex flex-col rounded-2xl bg-mono-surface shadow-2xl border border-mono-border-subtle overflow-hidden z-10 motion-reduce:transition-none motion-reduce:transform-none"
          >
            {/* 1. STICKY MODAL HEADER */}
            <div className="flex items-start justify-between px-6 sm:px-8 py-5 border-b border-mono-border-subtle bg-mono-surface shrink-0">
              <div className="pr-4 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="font-geist font-semibold text-xs uppercase tracking-wider text-mono-text-secondary">
                    {previewActivity.organization}
                  </span>
                  {previewActivity.isCurrent && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-geist font-semibold flex items-center gap-1.5 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {isId ? "Aktif" : "Active"}
                    </span>
                  )}
                </div>
                <h3
                  id="activity-modal-title"
                  className="font-sans text-xl sm:text-2xl font-bold text-mono-text-primary leading-tight"
                >
                  {previewActivity.title}
                </h3>
                {previewActivity.role && previewActivity.role !== previewActivity.title && (
                  <p className="font-sans text-xs sm:text-sm text-mono-text-secondary mt-1">
                    {previewActivity.role}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={isId ? "Tutup" : "Close"}
                className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-lg bg-mono-surface-muted hover:bg-mono-border-subtle flex items-center justify-center text-mono-text-secondary hover:text-mono-text-primary transition-colors cursor-pointer shrink-0 border border-mono-border-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2. SCROLLABLE MODAL BODY */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 sm:px-8 py-6 space-y-6 text-xs text-left min-h-0">
              {/* Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-5 border-b border-mono-border-subtle text-xs font-sans">
                <div>
                  <span className="text-mono-text-muted block font-geist font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {isId ? "Periode Waktu" : "Period"}
                  </span>
                  <span className="text-mono-text-primary font-mono font-medium mt-1 block">
                    {formatDateRange(
                      previewActivity.startDate,
                      previewActivity.endDate,
                      previewActivity.isCurrent,
                      isId
                    )}
                  </span>
                </div>

                <div>
                  <span className="text-mono-text-muted block font-geist font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {isId ? "Durasi" : "Duration"}
                  </span>
                  <span className="text-mono-text-primary font-mono font-medium mt-1 block">
                    {formatDuration(
                      previewActivity.startDate,
                      previewActivity.endDate,
                      previewActivity.isCurrent,
                      isId
                    ) || "-"}
                  </span>
                </div>

                <div>
                  <span className="text-mono-text-muted block font-geist font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {isId ? "Lokasi" : "Location"}
                  </span>
                  <span className="text-mono-text-primary font-medium mt-1 block truncate">
                    {previewActivity.location || "-"}
                  </span>
                </div>
              </div>

              {/* Description */}
              {previewActivity.description && (
                <div>
                  <h4 className="font-geist text-xs uppercase tracking-wider text-mono-text-secondary mb-2.5 font-semibold">
                    {isId ? "Deskripsi & Tanggung Jawab" : "Description & Responsibilities"}
                  </h4>

                  {bullets.length > 0 ? (
                    <ul className="space-y-2 bg-mono-surface-muted p-4 rounded-xl border border-mono-border-subtle text-xs sm:text-sm text-mono-text-secondary leading-relaxed">
                      {bullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-mono-text-primary mt-0.5 shrink-0" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : isRichText(previewActivity.description) ? (
                    <div
                      className="rich-text-content text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans space-y-2 bg-mono-surface-muted p-4 rounded-xl border border-mono-border-subtle"
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(previewActivity.description) }}
                    />
                  ) : (
                    <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed whitespace-pre-line bg-mono-surface-muted p-4 rounded-xl border border-mono-border-subtle font-sans">
                      {previewActivity.description}
                    </p>
                  )}
                </div>
              )}

              {/* Skills */}
              {previewActivity.skills && (
                <div>
                  <h4 className="font-geist text-xs uppercase tracking-wider text-mono-text-muted mb-2 font-semibold">
                    {isId ? "Keahlian & Bidang Fokus" : "Skills & Competencies"}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {previewActivity.skills.split(",").map((s, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md bg-mono-surface-muted border border-mono-border-subtle text-xs font-geist font-medium text-mono-text-secondary"
                      >
                        {s.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Attachment Preview (if any) */}
              {previewActivity.attachmentUrl && (
                <div className="p-4 rounded-xl bg-mono-surface-muted border border-mono-border-subtle flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-mono-surface border border-mono-border-subtle text-mono-text-primary flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono text-mono-text-secondary truncate">
                      {previewActivity.attachmentName || (isId ? "Dokumen / Piagam Kegiatan" : "Activity Attachment")}
                    </span>
                  </div>
                  <a
                    href={previewActivity.attachmentUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-mono-surface hover:bg-mono-border-subtle text-mono-text-primary text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 border border-mono-border-subtle"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isId ? "Unduh" : "Download"}</span>
                  </a>
                </div>
              )}
            </div>

            {/* 3. STICKY MODAL FOOTER */}
            <div className="flex flex-wrap items-center justify-end gap-3 px-6 sm:px-8 py-4 border-t border-mono-border-subtle bg-mono-surface shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-mono text-mono-text-secondary hover:text-mono-text-primary cursor-pointer transition-colors"
              >
                {isId ? "Tutup" : "Close"}
              </button>

              {previewActivity.linkUrl && (
                <a
                  href={previewActivity.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-mono-text-primary hover:opacity-90 text-mono-canvas font-mono font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-opacity"
                >
                  <span>{isId ? "Buka Publikasi Web" : "Open Documentation"}</span>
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

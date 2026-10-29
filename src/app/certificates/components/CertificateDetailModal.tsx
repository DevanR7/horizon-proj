"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Award,
  X,
  ExternalLink,
  Download,
  FileText,
  Maximize2,
  ZoomIn,
  CheckCircle2,
  Eye,
} from "lucide-react";
import {
  type PublicCertificationItem,
  formatDateHuman,
  getCertificationFileType,
  isRichText,
} from "../types";
import { sanitizeHtml } from "@/lib/sanitize";

export interface CertificateDetailModalProps {
  previewCert: PublicCertificationItem | null;
  onClose: () => void;
  isId: boolean;
}

export function CertificateDetailModal({
  previewCert,
  onClose,
  isId,
}: CertificateDetailModalProps) {
  const [mounted, setMounted] = useState(false);
  const [viewerSize, setViewerSize] = useState<"compact" | "standard" | "expanded">("standard");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll and handle Escape key while modal is active
  useEffect(() => {
    if (!previewCert) return;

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
  }, [previewCert, onClose]);

  if (!mounted) return null;

  const fileType = previewCert ? getCertificationFileType(previewCert.fileUrl) : "none";
  const hasRichDescription = previewCert ? isRichText(previewCert.description) : false;

  // Dynamic height for the PDF / Image previewer
  const viewerHeights = {
    compact: "h-64 sm:h-72",
    standard: "h-96 sm:h-[460px]",
    expanded: "h-[540px] sm:h-[680px]",
  };

  const modalNode = (
    <AnimatePresence>
      {previewCert && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 overflow-hidden pointer-events-none"
        >
          {/* Backdrop with blur - handles full viewport click to close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-md pointer-events-auto"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", damping: 28, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto relative w-full max-w-3xl max-h-[90vh] md:max-h-[85vh] flex flex-col rounded-3xl bg-[#fcfaf6] dark:bg-[#181615] border border-stone-200 dark:border-[#2E2A27] shadow-2xl overflow-hidden z-10"
          >
            {/* Sticky Header */}
            <div className="flex items-start justify-between px-6 sm:px-8 py-4 sm:py-5 border-b border-stone-200/80 dark:border-[#2E2A27] bg-[#fcfaf6]/95 dark:bg-[#181615]/95 backdrop-blur-md shrink-0">
              <div className="pr-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider border ${
                    previewCert.type === "COURSE"
                      ? "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25"
                      : previewCert.type === "BOOTCAMP"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                      : previewCert.type === "WORKSHOP"
                      ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25"
                      : "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25"
                  }`}>
                    {previewCert.type === "COURSE"
                      ? (isId ? "Kursus" : "Course")
                      : previewCert.type === "BOOTCAMP"
                      ? "Bootcamp"
                      : previewCert.type === "WORKSHOP"
                      ? "Workshop"
                      : (isId ? "Sertifikasi Profesi" : "Professional Certification")}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
                    {previewCert.issuer}
                  </span>
                  {previewCert.category && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-stone-200/70 dark:bg-[#252220] text-stone-700 dark:text-stone-300">
                      {previewCert.category}
                    </span>
                  )}
                </div>
                <h3 className="font-geist text-xl sm:text-2xl font-bold text-stone-900 dark:text-white mt-1 leading-snug">
                  {previewCert.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isId ? "Tutup" : "Close"}
                className="w-9 h-9 rounded-full bg-stone-200/80 dark:bg-[#252220] hover:bg-stone-300 dark:hover:bg-[#322e2b] flex items-center justify-center text-stone-600 dark:text-stone-300 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 sm:px-8 py-5 space-y-5 text-xs text-left min-h-0">
              {/* Credential Verification Plate */}
              <div className="p-4 sm:p-4.5 rounded-2xl bg-stone-100/90 dark:bg-[#1d1a18] border border-stone-200/90 dark:border-[#2E2A27] flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#C29B72]/15 border border-[#C29B72]/30 flex items-center justify-center text-[#8f663c] dark:text-[#e9bf93] shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-stone-900 dark:text-white truncate">
                      ID: {previewCert.credentialId || "N/A"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <CheckCircle2 className="w-3 h-3" />
                      {isId ? "Terverifikasi" : "Verified"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400 font-mono mt-0.5 flex-wrap">
                    <span>
                      {isId ? "Terbit:" : "Issued:"} {formatDateHuman(previewCert.issueDate, isId)}
                    </span>
                    <span>•</span>
                    <span>
                      {previewCert.doesNotExpire || !previewCert.expiryDate
                        ? isId
                          ? "Berlaku Selamanya"
                          : "Does Not Expire"
                        : `${isId ? "Hingga:" : "Until:"} ${formatDateHuman(previewCert.expiryDate, isId)}`}
                    </span>
                  </div>
                </div>
              </div>

              {previewCert.credentialUrl && (
                <a
                  href={previewCert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#8f663c] dark:text-[#e9bf93] hover:underline flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C29B72]/10 border border-[#C29B72]/30 transition-colors shrink-0"
                >
                  <span>{isId ? "Cek Validasi Asli" : "Verify Online"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {/* If no document uploaded, show the elegant decorative Folio Specimen plate */}
            {!previewCert.fileUrl && (
              <div className="my-4 rounded-2xl bg-gradient-to-br from-[#1C1917] to-[#100e0c] p-6 text-center text-white border border-stone-800 relative overflow-hidden shadow-inner">
                <div className="w-12 h-12 rounded-full bg-[#C29B72]/15 border border-[#C29B72]/40 flex items-center justify-center text-[#e9bf93] mx-auto mb-2.5">
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="font-serif italic text-lg sm:text-xl font-normal text-[#e9bf93]">
                  {previewCert.name}
                </h4>
                <p className="text-xs text-stone-300 font-sans mt-0.5">
                  {previewCert.issuer}
                </p>
                <div className="mt-3 flex items-center justify-center gap-3 font-mono text-[11px] text-stone-400">
                  <span>ID: {previewCert.credentialId || "N/A"}</span>
                  <span>•</span>
                  <span>{formatDateHuman(previewCert.issueDate, isId)}</span>
                </div>
              </div>
            )}


            {/* Document Viewer (PDF or Image with adjustable sizing) */}
            {previewCert.fileUrl && (
              <div className="my-2 rounded-2xl border border-stone-200/80 dark:border-[#2E2A27] bg-stone-100/60 dark:bg-[#12100f] p-4 flex flex-col gap-3">
                {/* Viewer Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-200/80 dark:border-[#2E2A27]">
                  <div className="flex items-center gap-2">
                    {fileType === "pdf" ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-xs font-semibold">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isId ? "Dokumen Resmi PDF" : "Official PDF Document"}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isId ? "Gambar Sertifikat" : "Certificate Specimen Image"}</span>
                      </span>
                    )}
                  </div>

                  {/* Sizing Controls */}
                  <div className="flex items-center gap-1 bg-stone-200/70 dark:bg-[#201d1b] p-1 rounded-xl">
                    <span className="text-[10px] font-mono uppercase text-stone-500 dark:text-stone-400 px-1.5 hidden sm:inline">
                      {isId ? "Ukuran:" : "Size:"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewerSize("compact")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        viewerSize === "compact"
                          ? "bg-white dark:bg-[#2e2a27] text-stone-900 dark:text-white shadow-xs"
                          : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
                      }`}
                    >
                      {isId ? "Ringkas" : "Compact"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewerSize("standard")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        viewerSize === "standard"
                          ? "bg-white dark:bg-[#2e2a27] text-stone-900 dark:text-white shadow-xs"
                          : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
                      }`}
                    >
                      {isId ? "Standar" : "Standard"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewerSize("expanded")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        viewerSize === "expanded"
                          ? "bg-white dark:bg-[#2e2a27] text-stone-900 dark:text-white shadow-xs"
                          : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
                      }`}
                    >
                      {isId ? "Penuh" : "Expanded"}
                    </button>
                  </div>
                </div>

                {/* PDF Viewer */}
                {fileType === "pdf" && (
                  <div className="flex flex-col gap-2">
                    <div
                      className={`w-full ${viewerHeights[viewerSize]} rounded-xl overflow-hidden border border-stone-300 dark:border-stone-800 bg-stone-900 shadow-md relative transition-all duration-300`}
                    >
                      <iframe
                        src={`${previewCert.fileUrl}#toolbar=0&navpanes=0`}
                        title={previewCert.name}
                        className="w-full h-full border-none"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono px-1">
                      <span>{isId ? "Gunakan tombol kontrol di peramban untuk navigasi halaman." : "Use browser controls to navigate pages."}</span>
                      <a
                        href={previewCert.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#8f663c] dark:text-[#e9bf93] hover:underline flex items-center gap-1 font-sans font-medium"
                      >
                        <Maximize2 className="w-3 h-3" />
                        <span>{isId ? "Buka Tab Baru" : "Open in New Tab"}</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Image Viewer */}
                {fileType === "image" && (
                  <div
                    className={`w-full ${viewerHeights[viewerSize]} rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-black/5 dark:bg-black/30 flex items-center justify-center relative group transition-all duration-300`}
                  >
                    <img
                      src={previewCert.fileUrl}
                      alt={previewCert.name}
                      className="max-h-full max-w-full object-contain mx-auto rounded-lg shadow-md"
                    />
                    <a
                      href={previewCert.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white text-xs font-semibold backdrop-blur-xs"
                    >
                      <ZoomIn className="w-4 h-4" />
                      <span>{isId ? "Klik untuk Melihat Resolusi Penuh" : "View Full Resolution"}</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Description (handles raw HTML or rich text gracefully) */}
            {previewCert.description && (
              <div className="my-4 pt-2">
                <h5 className="font-mono text-xs uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2 font-semibold">
                  {isId ? "Kompetensi & Uraian Silabus" : "Accredited Competencies & Syllabus"}
                </h5>
                {hasRichDescription ? (
                  <div
                    className="rich-text-content text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed space-y-2.5 font-sans bg-white/50 dark:bg-[#12100f]/60 p-4 rounded-xl border border-stone-200/60 dark:border-[#272320]"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(previewCert.description) }}
                  />
                ) : (
                  <div className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed font-sans whitespace-pre-wrap bg-white/50 dark:bg-[#12100f]/60 p-4 rounded-xl border border-stone-200/60 dark:border-[#272320]">
                    {previewCert.description}
                  </div>
                )}
              </div>
            )}

            {/* Skills */}
            {previewCert.skills && (
              <div className="my-3">
                <h5 className="font-mono text-xs uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2">
                  {isId ? "Keahlian Teruji" : "Validated Skills"}
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {previewCert.skills.split(",").map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md bg-stone-200/70 dark:bg-[#201d1b] border border-stone-200 dark:border-[#2E2A27] text-xs font-mono text-stone-800 dark:text-stone-200 font-medium"
                    >
                      {s.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
            </div>

            {/* Sticky Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-end gap-3 px-6 sm:px-8 py-3.5 sm:py-4 border-t border-stone-200/80 dark:border-[#2E2A27] bg-[#fcfaf6]/95 dark:bg-[#181615]/95 backdrop-blur-md shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white cursor-pointer"
              >
                {isId ? "Tutup" : "Close"}
              </button>

              {previewCert.credentialUrl && (
                <a
                  href={previewCert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-[#C29B72]/20 cursor-pointer transition-colors"
                >
                  <span>{isId ? "Buka Verifikasi Asli" : "Verify Online"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {previewCert.fileUrl && (
                <a
                  href={previewCert.fileUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-[#252220] hover:bg-stone-300 dark:hover:bg-[#2f2b29] text-stone-800 dark:text-stone-200 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isId ? "Unduh Berkas" : "Download File"}</span>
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

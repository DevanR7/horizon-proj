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
  CheckCircle2,
  Eye,
} from "lucide-react";
import {
  type PublicCertificationItem,
  formatValidityPeriod,
  isCertificationActive,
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
  const isActive = previewCert ? isCertificationActive(previewCert.expiryDate, previewCert.doesNotExpire) : true;
  const validityText = previewCert
    ? formatValidityPeriod(
        previewCert.issueDate,
        previewCert.expiryDate,
        previewCert.doesNotExpire,
        isId
      )
    : "";

  const skillsList = previewCert?.skills
    ? previewCert.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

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
          aria-labelledby="cert-modal-title"
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 overflow-hidden pointer-events-none"
        >
          {/* Backdrop with blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md pointer-events-auto motion-reduce:transition-none"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", damping: 28, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto relative w-full max-w-3xl max-h-[90vh] md:max-h-[85vh] flex flex-col rounded-2xl bg-mono-surface border border-mono-border-subtle shadow-2xl overflow-hidden z-10 motion-reduce:transition-none motion-reduce:transform-none"
          >
            {/* Header */}
            <div className="flex items-start justify-between px-6 sm:px-8 py-4 sm:py-5 border-b border-mono-border-subtle bg-mono-surface/95 backdrop-blur-md shrink-0">
              <div className="pr-4 text-left">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded font-sans text-xs font-semibold uppercase tracking-wider bg-mono-surface-muted text-mono-text-secondary border border-mono-border-subtle">
                    {previewCert.type === "COURSE"
                      ? isId ? "Kursus" : "Course"
                      : previewCert.type === "BOOTCAMP"
                      ? "Bootcamp"
                      : previewCert.type === "WORKSHOP"
                      ? "Workshop"
                      : isId ? "Sertifikasi Profesi" : "Professional Certification"}
                  </span>
                  <span className="font-sans text-xs sm:text-sm font-medium text-mono-text-muted">
                    {previewCert.issuer}
                  </span>
                  {previewCert.category && (
                    <span className="px-2 py-0.5 rounded font-sans text-xs font-medium bg-mono-surface-muted text-mono-text-secondary border border-mono-border-subtle/50">
                      {previewCert.category}
                    </span>
                  )}
                </div>
                <h3
                  id="cert-modal-title"
                  className="font-geist text-lg sm:text-2xl font-bold tracking-tight text-mono-text-primary mt-1.5 leading-snug"
                >
                  {previewCert.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={isId ? "Tutup" : "Close"}
                className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-lg bg-mono-surface-muted hover:bg-mono-border-subtle text-mono-text-secondary hover:text-mono-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 sm:px-8 py-5 space-y-5 text-xs text-left min-h-0">
              {/* Credential Verification Plate */}
              <div className="p-4 rounded-xl bg-mono-surface-muted/60 border border-mono-border-subtle flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-mono-surface border border-mono-border-subtle flex items-center justify-center text-mono-text-primary shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-sans text-xs font-semibold text-mono-text-primary truncate">
                        ID: {previewCert.credentialId || "-"}
                      </span>
                      {previewCert.doesNotExpire ? (
                        <span className="inline-flex items-center font-sans text-xs font-medium text-mono-text-secondary bg-mono-surface px-2 py-0.2 rounded border border-mono-border-subtle">
                          {isId ? "Seumur Hidup" : "Lifetime"}
                        </span>
                      ) : isActive ? (
                        <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.2 rounded border border-emerald-500/25">
                          <CheckCircle2 className="w-3 h-3" />
                          {isId ? "Aktif" : "Active"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center font-sans text-xs font-medium text-rose-700 dark:text-rose-400 bg-rose-500/10 px-2 py-0.2 rounded border border-rose-500/25">
                          {isId ? "Kedaluwarsa" : "Expired"}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-mono-text-secondary font-sans font-medium mt-0.5 flex-wrap">
                      <span>{validityText}</span>
                    </div>
                  </div>
                </div>

                {previewCert.credentialUrl && (
                  <a
                    href={previewCert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-sans font-medium text-mono-text-primary hover:text-mono-accent flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors shrink-0"
                  >
                    <span>{isId ? "Verifikasi Online" : "Verify Online"}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* Document Viewer (PDF or Image) */}
              {previewCert.fileUrl ? (
                <div className="rounded-xl border border-mono-border-subtle bg-mono-surface-muted/40 p-3.5 flex flex-col gap-3">
                  {/* Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-mono-border-subtle">
                    <div className="flex items-center gap-2">
                      {fileType === "pdf" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-sans text-xs font-medium bg-mono-surface border border-mono-border-subtle text-mono-text-primary">
                          <FileText className="w-3.5 h-3.5 text-mono-accent" />
                          <span>{isId ? "Dokumen Resmi PDF" : "Official PDF Document"}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-sans text-xs font-medium bg-mono-surface border border-mono-border-subtle text-mono-text-primary">
                          <Eye className="w-3.5 h-3.5 text-mono-accent" />
                          <span>{isId ? "Gambar Sertifikat" : "Certificate Specimen Image"}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-mono-surface p-0.5 rounded-lg border border-mono-border-subtle">
                        <button
                          type="button"
                          onClick={() => setViewerSize("compact")}
                          className={`px-2 py-0.5 rounded font-sans text-xs font-medium transition-colors cursor-pointer ${
                            viewerSize === "compact"
                              ? "bg-mono-border-strong text-white dark:text-mono-canvas"
                              : "text-mono-text-muted hover:text-mono-text-primary"
                          }`}
                        >
                          S
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewerSize("standard")}
                          className={`px-2 py-0.5 rounded font-sans text-xs font-medium transition-colors cursor-pointer ${
                            viewerSize === "standard"
                              ? "bg-mono-border-strong text-white dark:text-mono-canvas"
                              : "text-mono-text-muted hover:text-mono-text-primary"
                          }`}
                        >
                          M
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewerSize("expanded")}
                          className={`px-2 py-0.5 rounded font-sans text-xs font-medium transition-colors cursor-pointer ${
                            viewerSize === "expanded"
                              ? "bg-mono-border-strong text-white dark:text-mono-canvas"
                              : "text-mono-text-muted hover:text-mono-text-primary"
                          }`}
                        >
                          L
                        </button>
                      </div>

                      <a
                        href={previewCert.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover text-mono-text-secondary hover:text-mono-text-primary transition-colors cursor-pointer"
                        title={isId ? "Buka di Tab Baru" : "Open in New Tab"}
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Mobile PDF Fallback Callout */}
                  {fileType === "pdf" && (
                    <div className="flex sm:hidden items-center justify-between gap-2 p-2.5 rounded-lg bg-mono-surface border border-mono-border-subtle text-[11px] font-sans text-mono-text-secondary">
                      <span>
                        {isId
                          ? "Pratinjau PDF tidak muncul di ponsel?"
                          : "PDF preview not showing on mobile?"}
                      </span>
                      <a
                        href={previewCert.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-mono-accent hover:underline shrink-0 min-h-[36px] py-1"
                      >
                        <span>{isId ? "Buka Langsung" : "Open Directly"}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  {/* Frame */}
                  <div
                    className={`w-full ${viewerHeights[viewerSize]} rounded-lg overflow-hidden bg-black/5 dark:bg-black/40 border border-mono-border-subtle relative transition-all duration-300`}
                  >
                    {fileType === "pdf" ? (
                      <iframe
                        src={`${previewCert.fileUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                        title={previewCert.name}
                        className="w-full h-full border-0"
                      >
                        <div className="p-6 text-center font-sans text-xs text-mono-text-secondary">
                          <p className="mb-2">
                            {isId
                              ? "Pratinjau berkas PDF tidak didukung pada browser Anda."
                              : "Inline PDF preview is not supported on this browser."}
                          </p>
                          <a
                            href={previewCert.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-mono-accent underline inline-flex items-center gap-1"
                          >
                            <span>{isId ? "Buka berkas di tab baru" : "Open document in a new tab"}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </iframe>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-2 bg-checkerboard overflow-auto">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewCert.fileUrl}
                          alt={previewCert.name}
                          className="max-w-full max-h-full object-contain rounded shadow-sm"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ) : null}

              {/* Skills / Competencies tags */}
              {skillsList.length > 0 && (
                <div className="space-y-1.5">
                  <h5 className="font-sans text-xs font-semibold uppercase tracking-wider text-mono-text-muted">
                    {isId ? "Kompetensi & Keahlian Terkait" : "Competencies & Skills"}
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {skillsList.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="font-sans text-xs font-medium px-2.5 py-1 rounded bg-mono-surface-muted text-mono-text-secondary border border-mono-border-subtle"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description / Syllabus */}
              {previewCert.description && (
                <div className="space-y-2 pt-1 border-t border-mono-border-subtle/70">
                  <h5 className="font-sans text-xs font-semibold uppercase tracking-wider text-mono-text-muted">
                    {isId ? "Silabus & Ringkasan Materi" : "Syllabus & Scope"}
                  </h5>
                  {hasRichDescription ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(previewCert.description),
                      }}
                      className="rich-text-content font-sans text-xs sm:text-sm text-mono-text-secondary leading-relaxed space-y-2 prose prose-sm dark:prose-invert max-w-none"
                    />
                  ) : (
                    <p className="font-sans text-xs sm:text-sm text-mono-text-secondary leading-relaxed whitespace-pre-line">
                      {previewCert.description}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 sm:px-8 py-3.5 border-t border-mono-border-subtle bg-mono-surface shrink-0">
              <span className="font-sans text-xs text-mono-text-muted font-medium">
                {isId ? "Registri Terverifikasi" : "Verified Registry"}
              </span>

              <div className="flex items-center gap-2">
                {previewCert.fileUrl && (
                  <a
                    href={previewCert.fileUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover text-mono-text-primary font-sans text-xs font-medium transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isId ? "Unduh Berkas" : "Download File"}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg bg-mono-border-strong text-white dark:text-mono-canvas font-sans text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {isId ? "Tutup" : "Close"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalNode, document.body);
}

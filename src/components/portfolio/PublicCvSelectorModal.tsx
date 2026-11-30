"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { Download, ExternalLink, FileText, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { PublicResumeOption } from "@/lib/profile";
import { useLanguage } from "@/context/LanguageContext";
import { stripHtml } from "@/lib/utils";

interface PublicCvContextValue {
  resumes: PublicResumeOption[];
  hasCv: boolean;
  singleDownloadHref: string | null;
  openSelector: () => void;
}

const PublicCvContext = createContext<PublicCvContextValue>({
  resumes: [],
  hasCv: false,
  singleDownloadHref: null,
  openSelector: () => {},
});

export function usePublicCv() {
  return useContext(PublicCvContext);
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "PDF";
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.max(1, Math.round(kb))} KB · PDF`;
  }
  return `${(kb / 1024).toFixed(2)} MB · PDF`;
}

export interface PublicCvProviderProps {
  resumes: PublicResumeOption[];
  hasLegacyCv?: boolean;
  children: React.ReactNode;
}

export function PublicCvProvider({
  resumes,
  hasLegacyCv = false,
  children,
}: PublicCvProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const { language } = useLanguage();
  const isId = language === "id";
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const hasCv = resumes.length > 0 || hasLegacyCv;
  const singleDownloadHref =
    resumes.length === 1
      ? `/api/resume/download?id=${resumes[0].id}`
      : resumes.length === 0 && hasLegacyCv
      ? "/api/resume/download"
      : null;

  const openSelector = useCallback(() => {
    if (resumes.length > 1) {
      if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
        lastFocusedRef.current = document.activeElement;
      }
      setIsOpen(true);
    } else if (singleDownloadHref && typeof window !== "undefined") {
      window.open(singleDownloadHref, "_blank", "noopener,noreferrer");
    }
  }, [resumes.length, singleDownloadHref]);

  const closeSelector = useCallback(() => {
    setIsOpen(false);
    if (lastFocusedRef.current) {
      const target = lastFocusedRef.current;
      lastFocusedRef.current = null;
      requestAnimationFrame(() => target.focus());
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const rafId = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSelector();
        return;
      }

      if (e.key === "Tab" && dialogPanelRef.current) {
        const focusable = dialogPanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeSelector]);

  return (
    <PublicCvContext.Provider
      value={{
        resumes,
        hasCv,
        singleDownloadHref,
        openSelector,
      }}
    >
      {children}

      <AnimatePresence>
        {isOpen && resumes.length > 0 && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="public-cv-selector-title"
          >
            {/* Scrim backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.18 }}
              onClick={closeSelector}
              aria-hidden="true"
              className="fixed inset-0 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs"
            />

            {/* Dialog panel */}
            <motion.div
              ref={dialogPanelRef}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
              }
              className="relative z-10 w-full max-w-xl rounded-2xl bg-white dark:bg-[#101726] border border-slate-200 dark:border-[#1e293b] shadow-[0_24px_48px_-12px_rgba(15,23,42,0.28)] dark:shadow-[0_24px_54px_-12px_rgba(0,0,0,0.75)] overflow-hidden font-sans"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200 dark:border-[#1e293b]">
                <div className="min-w-0">
                  <h2
                    id="public-cv-selector-title"
                    className="font-geist text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 tracking-tight"
                  >
                    {isId ? "Pilih Dokumen CV" : "Select Curriculum Vitae"}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {isId
                      ? "Pilih versi dokumen aktif yang ingin Anda buka atau unduh."
                      : "Choose an active resume version to preview or download."}
                  </p>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeSelector}
                  aria-label={isId ? "Tutup dialog pilihan CV" : "Close CV selector dialog"}
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 -mt-1 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 active:scale-[0.96] motion-reduce:transform-none transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Active Resume Options List */}
              <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5 flex flex-col gap-3">
                {resumes.map((item) => {
                  const plainDesc = stripHtml(item.description);
                  const viewUrl = `/api/resume/download?id=${item.id}`;
                  const downloadUrl = `/api/resume/download?id=${item.id}&download=1`;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl p-4 bg-slate-50 dark:bg-[#131b2e] border border-slate-200 dark:border-[#1e293b] hover:border-slate-300 dark:hover:border-slate-600 transition-colors flex flex-col gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-white dark:bg-[#101726] border border-slate-200 dark:border-[#1e293b] text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-geist text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {item.title}
                            </h3>
                            {item.isPrimary && (
                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-sky-500/10 dark:bg-sky-400/15 text-sky-800 dark:text-sky-300 border border-sky-500/25">
                                {isId ? "Utama" : "Primary"}
                              </span>
                            )}
                            {item.versionTag && (
                              <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                                {item.versionTag}
                              </span>
                            )}
                          </div>

                          <p className="text-xs font-mono text-slate-600 dark:text-slate-300 mt-1">
                            {formatFileSize(item.fileSize)}
                          </p>

                          {plainDesc && (
                            <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed line-clamp-2">
                              {plainDesc}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200/70 dark:border-[#1e293b]">
                        <a
                          href={viewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={closeSelector}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 bg-white dark:bg-[#101726] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.985] motion-reduce:transform-none text-xs font-medium text-slate-800 dark:text-slate-200 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isId ? "Buka PDF" : "Preview"}</span>
                        </a>

                        <a
                          href={downloadUrl}
                          onClick={closeSelector}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg border border-slate-900 dark:border-white bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 active:scale-[0.985] motion-reduce:transform-none text-white dark:text-slate-950 text-xs font-semibold shadow-xs hover:shadow-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isId ? "Unduh CV" : "Download CV"}</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </PublicCvContext.Provider>
  );
}

export interface PublicCvActionButtonProps {
  className?: string;
  children: React.ReactNode;
}

/**
 * Renders a direct `<a>` link when exactly 1 CV is active,
 * a `<button>` opening the CV version selector dialog when 2+ CVs are active,
 * or `null` when zero CVs are active.
 */
export function PublicCvActionButton({ className = "", children }: PublicCvActionButtonProps) {
  const { resumes, hasCv, singleDownloadHref, openSelector } = usePublicCv();

  if (!hasCv) {
    return null;
  }

  if (resumes.length > 1) {
    return (
      <button
        type="button"
        onClick={openSelector}
        aria-haspopup="dialog"
        className={className}
      >
        {children}
      </button>
    );
  }

  if (singleDownloadHref) {
    return (
      <a
        href={singleDownloadHref}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }

  return null;
}

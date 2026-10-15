"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Award, X, ExternalLink, Download } from "lucide-react";
import { type PublicCertificationItem, formatDateHuman } from "../types";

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
  return (
    <AnimatePresence>
      {previewCert && (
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
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-stone-200/80 dark:border-[#2E2A27]">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
                  {previewCert.issuer}
                </span>
                <h3 className="font-geist text-xl sm:text-2xl font-bold text-stone-900 dark:text-white mt-1">
                  {previewCert.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-stone-100 dark:bg-[#252220] flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Certificate Sheet Display */}
            <div className="my-5 rounded-2xl bg-gradient-to-br from-[#1C1917] to-[#100e0c] p-6 text-center text-white border border-stone-800 relative overflow-hidden">
              <div className="w-14 h-14 rounded-full bg-[#C29B72]/15 border border-[#C29B72]/40 flex items-center justify-center text-[#e9bf93] mx-auto mb-3">
                <Award className="w-7 h-7" />
              </div>
              <h4 className="font-serif italic text-lg sm:text-xl font-normal text-[#e9bf93]">
                {previewCert.name}
              </h4>
              <p className="text-xs text-stone-300 font-sans mt-1">
                {previewCert.issuer}
              </p>
              <div className="mt-3 flex items-center justify-center gap-3 font-mono text-[11px] text-stone-400">
                <span>ID: {previewCert.credentialId || "N/A"}</span>
                <span>•</span>
                <span>{formatDateHuman(previewCert.issueDate, isId)}</span>
              </div>
              {previewCert.fileUrl && (
                <div className="mt-4 pt-4 border-t border-stone-800">
                  <img
                    src={previewCert.fileUrl}
                    alt={previewCert.name}
                    className="max-h-60 mx-auto rounded-lg object-contain shadow-md"
                  />
                </div>
              )}
            </div>

            {/* Description */}
            {previewCert.description && (
              <div className="my-4">
                <h5 className="font-mono text-xs uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-1">
                  {isId ? "Kompetensi Terakreditasi" : "Accredited Competencies"}
                </h5>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed">
                  {previewCert.description}
                </p>
              </div>
            )}

            {/* Skills */}
            {previewCert.skills && (
              <div className="my-4">
                <h5 className="font-mono text-xs uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2">
                  {isId ? "Keahlian Teruji" : "Validated Skills"}
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {previewCert.skills.split(",").map((s, idx) => (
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

            {/* Footer buttons */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-stone-200/80 dark:border-[#2E2A27] mt-6">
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
                  className="px-5 py-2 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-[#C29B72]/20 cursor-pointer"
                >
                  <span>{isId ? "Buka Verifikasi Asli" : "Verify Online"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {previewCert.fileUrl && (
                <a
                  href={previewCert.fileUrl}
                  download
                  className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-[#252220] hover:bg-stone-300 dark:hover:bg-[#2f2b29] text-stone-800 dark:text-stone-200 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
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
}

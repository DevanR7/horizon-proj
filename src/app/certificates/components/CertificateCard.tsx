"use client";

import React, { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, ExternalLink } from "lucide-react";
import {
  type PublicCertificationItem,
  formatValidityPeriod,
  isCertificationActive,
} from "../types";

export interface CertificateCardProps {
  cert: PublicCertificationItem;
  isId: boolean;
  onPreview: (cert: PublicCertificationItem) => void;
  selectedSkill?: string | null;
  onSelectSkill?: (skill: string | null) => void;
}

export function CertificateCard({
  cert,
  isId,
  onPreview,
  selectedSkill,
  onSelectSkill,
}: CertificateCardProps) {
  const [copied, setCopied] = useState(false);
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (prefersReduced || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      cardRef.current.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    },
    [prefersReduced]
  );

  const isActive = isCertificationActive(cert.expiryDate, cert.doesNotExpire);
  const validityText = formatValidityPeriod(
    cert.issueDate,
    cert.expiryDate,
    cert.doesNotExpire,
    isId
  );

  const skillsList = cert.skills
    ? cert.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const handleCopyId = () => {
    if (cert.credentialId && typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(cert.credentialId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const categoryLabel =
    cert.category?.trim() ||
    (cert.type === "CERTIFICATION"
      ? isId
        ? "Sertifikasi Profesi"
        : "Professional Certification"
      : cert.type === "COURSE"
      ? isId
        ? "Kursus & Spesialisasi"
        : "Course & Specialization"
      : cert.type === "BOOTCAMP"
      ? "Bootcamp"
      : "Workshop");

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      aria-label={`${cert.name}, ${cert.issuer}`}
      className="cert-card group/card relative flex flex-col justify-between bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover rounded-2xl p-5 sm:p-6 transition-all duration-300 ease-out hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 motion-reduce:transition-none overflow-hidden h-full"
    >
      {/* Subtle Cursor Surface Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-0"
        style={{
          background:
            "radial-gradient(360px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(56, 189, 248, 0.07), transparent 70%)",
        }}
      />

      {/* Crisp 1px Luminous Border Follow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-20"
        style={{
          background:
            "radial-gradient(240px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(56, 189, 248, 0.45), transparent 70%)",
          padding: "1px",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      <div className="relative z-10">
        {/* Editorial Issuer & Validity Status Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-sans text-xs font-semibold text-sky-700 dark:text-sky-400 truncate">
              {cert.issuer}
            </span>
            <span className="font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {categoryLabel}
            </span>
          </div>

          {cert.doesNotExpire ? (
            <span className="font-geist text-[11px] font-medium text-slate-700 dark:text-slate-300 bg-mono-surface-muted px-2.5 py-0.5 rounded-md border border-mono-border-subtle shrink-0">
              {isId ? "Permanen" : "Lifetime"}
            </span>
          ) : isActive ? (
            <span className="inline-flex items-center gap-1.5 font-geist text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/25 shrink-0">
              <span
                className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                aria-hidden="true"
              />
              <span>{isId ? "Aktif" : "Active"}</span>
            </span>
          ) : (
            <span className="font-geist text-[11px] font-medium text-rose-700 dark:text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-md border border-rose-500/25 shrink-0">
              {isId ? "Kedaluwarsa" : "Expired"}
            </span>
          )}
        </div>

        {/* Title Button */}
        <h3 className="font-geist text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-white leading-snug mb-4">
          <button
            type="button"
            onClick={() => onPreview(cert)}
            className="text-left hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline line-clamp-2"
          >
            {cert.name}
          </button>
        </h3>

        {/* Clean Tabular Key-Value Metadata */}
        <dl className="grid grid-cols-2 gap-3 pt-3.5 mb-4 border-t border-mono-border-subtle/70 text-left">
          <div className="min-w-0">
            <dt className="font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
              {isId ? "ID Kredensial" : "Credential ID"}
            </dt>
            <dd className="font-geist tabular-nums text-xs font-semibold text-slate-900 dark:text-slate-100 truncate select-all">
              {cert.credentialId || "-"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
              {cert.doesNotExpire
                ? isId
                  ? "Diterbitkan"
                  : "Issued"
                : isId
                ? "Masa Berlaku"
                : "Validity Period"}
            </dt>
            <dd className="font-geist tabular-nums text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
              {validityText}
            </dd>
          </div>
        </dl>

        {/* Clickable Competencies Tags */}
        {skillsList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {skillsList.slice(0, 4).map((skill) => {
              const isMatched =
                Boolean(selectedSkill) &&
                selectedSkill?.toLowerCase() === skill.toLowerCase();
              return (
                <button
                  key={skill}
                  type="button"
                  aria-pressed={isMatched}
                  aria-label={`${isId ? "Filter kredensial dengan topik" : "Filter credentials by"} ${skill}`}
                  onClick={() => onSelectSkill?.(isMatched ? null : skill)}
                  className={`px-2.5 py-0.5 rounded-md font-sans text-xs font-medium transition-transform duration-150 active:scale-95 cursor-pointer ${
                    isMatched
                      ? "bg-sky-500 text-white font-semibold border border-sky-500"
                      : "bg-mono-tag-bg text-mono-tag-text border border-mono-border-subtle hover:border-mono-border-hover hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
            {skillsList.length > 4 && (
              <span className="font-geist tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400 px-1 py-0.5">
                +{skillsList.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-mono-border-subtle/70 text-xs font-geist">
        <button
          type="button"
          onClick={() => onPreview(cert)}
          className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-900 dark:text-white hover:text-sky-700 dark:hover:text-sky-400 hover:underline underline-offset-4 transition-colors cursor-pointer font-semibold"
        >
          {cert.fileUrl
            ? isId
              ? "Dokumen PDF"
              : "PDF Document"
            : isId
            ? "Rincian Kredensial"
            : "Credential Detail"}
        </button>

        <div className="flex items-center gap-3">
          {cert.credentialUrl && (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors font-medium"
              title={isId ? "Buka Tautan Verifikasi Resmi" : "Open Official Verification Link"}
            >
              <span>{isId ? "Verifikasi" : "Verify"}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}

          {cert.credentialId && (
            <motion.button
              type="button"
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              onClick={handleCopyId}
              aria-label={
                copied
                  ? isId
                    ? "ID Kredensial berhasil disalin"
                    : "Credential ID copied"
                  : isId
                  ? "Salin ID Kredensial"
                  : "Copy Credential ID"
              }
              className={`inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] transition-colors cursor-pointer font-geist text-xs font-medium ${
                copied
                  ? "text-emerald-700 dark:text-emerald-400 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {copied ? (
                <>
                  <span role="status" aria-live="polite">
                    {isId ? "Tersalin" : "Copied"}
                  </span>
                  <motion.span
                    initial={prefersReduced ? false : { scale: 0.55 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 520, damping: 20 }}
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                  </motion.span>
                </>
              ) : (
                <>
                  <span>{isId ? "Salin ID" : "Copy ID"}</span>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                </>
              )}
            </motion.button>
          )}
        </div>
      </div>
    </article>
  );
}

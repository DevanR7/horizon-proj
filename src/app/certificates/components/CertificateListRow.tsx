"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, ExternalLink } from "lucide-react";
import {
  type PublicCertificationItem,
  formatValidityPeriod,
  isCertificationActive,
} from "../types";

export interface CertificateListRowProps {
  cert: PublicCertificationItem;
  isId: boolean;
  onPreview: (cert: PublicCertificationItem) => void;
  selectedSkill?: string | null;
  onSelectSkill?: (skill: string | null) => void;
}

export function CertificateListRow({
  cert,
  isId,
  onPreview,
  selectedSkill,
  onSelectSkill,
}: CertificateListRowProps) {
  const [copied, setCopied] = useState(false);
  const prefersReduced = useReducedMotion();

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

  return (
    <article
      aria-label={`${cert.name}, ${cert.issuer}`}
      className="cert-card-list bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover hover:bg-mono-surface-muted/35 rounded-2xl p-4 sm:p-5 transition-all duration-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
    >
      {/* Left: Issuer, Title, Status, Clickable Skills */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="font-sans text-xs font-semibold text-sky-700 dark:text-sky-400">
            {cert.issuer}
          </span>
          {cert.category && (
            <>
              <span className="text-slate-400 dark:text-slate-600 text-xs" aria-hidden="true">
                /
              </span>
              <span className="font-sans text-xs font-medium text-slate-500 dark:text-slate-400">
                {cert.category}
              </span>
            </>
          )}
          {cert.isFeatured && (
            <span className="font-geist text-[11px] font-medium text-sky-700 dark:text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-md">
              {isId ? "Unggulan" : "Featured"}
            </span>
          )}
          {cert.doesNotExpire ? (
            <span className="font-geist text-[11px] font-medium text-slate-700 dark:text-slate-300 bg-mono-surface-muted px-2 py-0.5 rounded-md border border-mono-border-subtle">
              {isId ? "Permanen" : "Lifetime"}
            </span>
          ) : isActive ? (
            <span className="inline-flex items-center gap-1 font-geist text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/25">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
              <span>{isId ? "Aktif" : "Active"}</span>
            </span>
          ) : (
            <span className="font-geist text-[11px] font-medium text-rose-700 dark:text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/25">
              {isId ? "Kedaluwarsa" : "Expired"}
            </span>
          )}
        </div>

        <h3 className="font-geist text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-white leading-snug">
          <button
            type="button"
            onClick={() => onPreview(cert)}
            className="text-left hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            {cert.name}
          </button>
        </h3>

        {skillsList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {skillsList.slice(0, 4).map((skill) => {
              const isMatched =
                Boolean(selectedSkill) &&
                selectedSkill?.toLowerCase() === skill.toLowerCase();
              return (
                <button
                  key={skill}
                  type="button"
                  aria-pressed={isMatched}
                  onClick={() => onSelectSkill?.(isMatched ? null : skill)}
                  className={`font-sans text-xs font-medium px-2 py-0.5 rounded-md transition-transform duration-150 active:scale-95 cursor-pointer ${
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
              <span className="font-geist tabular-nums text-xs text-slate-500 dark:text-slate-400 px-1 py-0.5">
                +{skillsList.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Middle: Tabular ID & Validity */}
      <dl className="flex flex-wrap lg:flex-col items-baseline lg:items-end justify-between lg:justify-center gap-x-4 gap-y-1 text-xs shrink-0 border-t lg:border-t-0 pt-2.5 lg:pt-0 border-mono-border-subtle/60">
        <div className="flex items-center gap-1.5">
          <dt className="text-slate-500 dark:text-slate-400 font-sans text-[11px]">
            ID:
          </dt>
          <dd className="font-geist tabular-nums font-semibold text-slate-900 dark:text-slate-100 select-all">
            {cert.credentialId || "-"}
          </dd>
        </div>
        <dd className="font-geist tabular-nums text-slate-600 dark:text-slate-400 text-xs">
          {validityText}
        </dd>
      </dl>

      {/* Right: Accessible Actions */}
      <div className="flex flex-wrap items-center gap-3 shrink-0 border-t lg:border-t-0 pt-2 lg:pt-0 border-mono-border-subtle/60 text-xs font-geist">
        <button
          type="button"
          onClick={() => onPreview(cert)}
          className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-slate-900 dark:text-white hover:text-sky-700 dark:hover:text-sky-400 hover:underline underline-offset-4 transition-colors cursor-pointer font-semibold"
        >
          {cert.fileUrl
            ? isId
              ? "Dokumen PDF"
              : "PDF Doc"
            : isId
            ? "Rincian"
            : "Details"}
        </button>

        {cert.credentialUrl && (
          <a
            href={cert.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors font-medium"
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
    </article>
  );
}

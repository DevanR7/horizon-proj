"use client";

import React, { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { Check, Copy, ExternalLink, FileText, Eye } from "lucide-react";
import {
  type PublicCertificationItem,
  formatValidityPeriod,
  getCertificationFileType,
  isCertificationActive,
  stripHtml,
} from "../types";

export interface FeaturedCertificateCardProps {
  cert: PublicCertificationItem;
  isId: boolean;
  onPreview: (cert: PublicCertificationItem) => void;
  selectedSkill: string | null;
  onSelectSkill?: (skill: string | null) => void;
}

export function FeaturedCertificateCard({
  cert,
  isId,
  onPreview,
  selectedSkill,
  onSelectSkill,
}: FeaturedCertificateCardProps) {
  const [copied, setCopied] = useState(false);
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const specimenRef = useRef<HTMLDivElement>(null);

  // Smooth spring 3D micro-tilt + foil specular sheen for the certificate specimen plaque
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24, mass: 0.6 });
  const foilGradient = useMotionTemplate`radial-gradient(360px circle at ${sheenX}% ${sheenY}%, rgba(56, 189, 248, 0.18), transparent 65%)`;

  const handleCardPointerMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (prefersReduced || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      cardRef.current.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);

      if (specimenRef.current) {
        const sRect = specimenRef.current.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (e.clientX - sRect.left) / sRect.width));
        const py = Math.min(1, Math.max(0, (e.clientY - sRect.top) / sRect.height));
        rawRotateX.set((0.5 - py) * 5.5);
        rawRotateY.set((px - 0.5) * 6.5);
        sheenX.set(px * 100);
        sheenY.set(py * 100);
      }
    },
    [prefersReduced, rawRotateX, rawRotateY, sheenX, sheenY]
  );

  const handleCardPointerLeave = useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    sheenX.set(50);
    sheenY.set(50);
  }, [rawRotateX, rawRotateY, sheenX, sheenY]);

  const isActive = isCertificationActive(cert.expiryDate, cert.doesNotExpire);
  const validityText = formatValidityPeriod(
    cert.issueDate,
    cert.expiryDate,
    cert.doesNotExpire,
    isId
  );
  const fileType = getCertificationFileType(cert.fileUrl);
  const excerpt = stripHtml(cert.description);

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
      ref={cardRef}
      onMouseMove={handleCardPointerMove}
      onMouseLeave={handleCardPointerLeave}
      aria-label={`${cert.name}, ${cert.issuer}`}
      className="group/featured relative grid grid-cols-1 lg:grid-cols-12 rounded-2xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors duration-300 overflow-hidden"
    >
      {/* Subtle 1px cursor-tracking border highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover/featured:opacity-100 transition-opacity duration-300 z-20"
        style={{
          background:
            "radial-gradient(320px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(56, 189, 248, 0.48), transparent 70%)",
          padding: "1px",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      {/* Left Editorial Column (7 cols) */}
      <div className="relative z-10 lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs font-sans">
              <span className="font-semibold text-sky-700 dark:text-sky-400">
                {cert.issuer}
              </span>
              {cert.category && (
                <>
                  <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                    /
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 font-medium">
                    {cert.category}
                  </span>
                </>
              )}
            </div>

            {cert.doesNotExpire ? (
              <span className="font-geist text-[11px] font-medium text-slate-700 dark:text-slate-300 px-2.5 py-0.5 rounded-md bg-mono-surface-muted border border-mono-border-subtle shrink-0">
                {isId ? "Permanen" : "Lifetime"}
              </span>
            ) : isActive ? (
              <span className="inline-flex items-center gap-1.5 font-geist text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/25 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
                <span>{isId ? "Aktif" : "Active"}</span>
              </span>
            ) : (
              <span className="font-geist text-[11px] font-medium text-rose-700 dark:text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-md border border-rose-500/25 shrink-0">
                {isId ? "Kedaluwarsa" : "Expired"}
              </span>
            )}
          </div>

          <h3 className="font-geist text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug mb-2.5">
            <button
              type="button"
              onClick={() => onPreview(cert)}
              className="text-left hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              {cert.name}
            </button>
          </h3>

          {excerpt && (
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 mb-5">
              {excerpt}
            </p>
          )}

          {/* Tabular Metadata Row */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-mono-border-subtle text-xs">
            <div className="min-w-0">
              <dt className="font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                {isId ? "ID Kredensial" : "Credential ID"}
              </dt>
              <dd className="font-geist tabular-nums font-semibold text-slate-900 dark:text-slate-100 truncate select-all">
                {cert.credentialId || "-"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="font-sans text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                {cert.doesNotExpire
                  ? isId
                    ? "Tanggal Terbit"
                    : "Issued"
                  : isId
                  ? "Masa Berlaku"
                  : "Validity Period"}
              </dt>
              <dd className="font-geist tabular-nums font-medium text-slate-700 dark:text-slate-300 truncate">
                {validityText}
              </dd>
            </div>
          </dl>
        </div>

        {/* Clickable Competencies + Actions */}
        <div className="flex flex-col gap-4 pt-4 border-t border-mono-border-subtle">
          {skillsList.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {skillsList.slice(0, 5).map((skill) => {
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
                    className={`px-2.5 py-1 rounded-md text-xs font-sans font-medium transition-transform duration-150 active:scale-95 cursor-pointer ${
                      isMatched
                        ? "bg-sky-500 text-white font-semibold border border-sky-500"
                        : "bg-mono-tag-bg text-mono-tag-text border border-mono-border-subtle hover:border-mono-border-hover hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => onPreview(cert)}
              className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-4.5 py-2 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-xs font-geist font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer"
            >
              {fileType === "pdf" ? (
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {cert.fileUrl
                  ? isId
                    ? "Buka Pratinjau Dokumen"
                    : "Preview Credential"
                  : isId
                  ? "Lihat Rincian"
                  : "View Details"}
              </span>
            </button>

            <div className="flex items-center gap-2">
              {cert.credentialUrl && (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full border border-mono-border-subtle hover:border-mono-border-hover text-xs font-geist font-medium text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                >
                  <span>{isId ? "Verifikasi Resmi" : "Verify Online"}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}

              {cert.credentialId && (
                <motion.button
                  type="button"
                  whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                  onClick={handleCopyId}
                  aria-label={
                    copied
                      ? isId
                        ? "ID kredensial tersalin"
                        : "Credential ID copied"
                      : isId
                      ? "Salin ID kredensial"
                      : "Copy credential ID"
                  }
                  className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-full border text-xs font-geist font-medium transition-colors cursor-pointer ${
                    copied
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold"
                      : "border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {copied ? (
                    <>
                      <span role="status" aria-live="polite">
                        {isId ? "Tersalin" : "Copied"}
                      </span>
                      <motion.span
                        initial={prefersReduced ? false : { scale: 0.6 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 20 }}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      </motion.span>
                    </>
                  ) : (
                    <>
                      <span>{isId ? "Salin ID" : "Copy ID"}</span>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    </>
                  )}
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Interactive 3D Specimen Plaque Column (5 cols) */}
      <div
        ref={specimenRef}
        style={{ perspective: 900 }}
        className="relative z-10 lg:col-span-5 bg-mono-surface-muted/45 border-t lg:border-t-0 lg:border-l border-mono-border-subtle p-5 sm:p-6 flex items-center justify-center"
      >
        <motion.div
          style={prefersReduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative w-full"
        >
          {cert.fileUrl && fileType === "image" ? (
            <button
              type="button"
              onClick={() => onPreview(cert)}
              aria-label={`${isId ? "Perbesar sertifikat" : "Inspect certificate"} ${cert.name}`}
              className="relative block w-full aspect-[4/3] rounded-xl overflow-hidden border border-mono-border-subtle bg-slate-950 group/specimen cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 dark:focus-visible:ring-sky-400 shadow-sm"
            >
              <Image
                src={cert.fileUrl}
                alt={cert.name}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-center group-hover/specimen:scale-[1.03] transition-transform duration-500 motion-reduce:transform-none motion-reduce:transition-none"
              />
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: foilGradient }}
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover/featured:opacity-100 transition-opacity duration-300"
                />
              )}
            </button>
          ) : (
            <div className="relative w-full min-h-[210px] rounded-xl border border-mono-border-subtle bg-mono-surface p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-hidden shadow-xs">
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: foilGradient }}
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover/featured:opacity-100 transition-opacity duration-300"
                />
              )}

              <div className="relative z-10 flex items-start justify-between gap-3">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {cert.fileUrl
                    ? isId
                      ? "Dokumen PDF Resmi"
                      : "Official PDF Record"
                    : isId
                    ? "Catatan Kredensial"
                    : "Credential Record"}
                </span>
                {cert.fileUrl && (
                  <FileText
                    className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="relative z-10 space-y-1">
                <p className="font-sans text-xs font-medium text-slate-500 dark:text-slate-400">
                  {cert.issuer}
                </p>
                <p className="font-geist text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                  {cert.name}
                </p>
              </div>

              <div className="relative z-10 pt-3 border-t border-mono-border-subtle flex items-center justify-between gap-2 text-xs">
                <span className="font-geist tabular-nums text-slate-600 dark:text-slate-400 truncate">
                  {cert.credentialId ? `#${cert.credentialId}` : validityText}
                </span>
                <button
                  type="button"
                  onClick={() => onPreview(cert)}
                  className="font-geist font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer shrink-0 min-h-[36px] inline-flex items-center"
                >
                  {cert.fileUrl
                    ? isId
                      ? "Buka PDF"
                      : "Open PDF"
                    : isId
                    ? "Lihat Catatan"
                    : "Inspect"}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </article>
  );
}

export default FeaturedCertificateCard;

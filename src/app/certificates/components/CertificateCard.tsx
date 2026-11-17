"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  Terminal,
  GraduationCap,
  Cloud,
  Database,
  ArrowUpRight,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import {
  type PublicCertificationItem,
  formatValidityPeriod,
  isCertificationActive,
} from "../types";

export interface CertificateCardProps {
  cert: PublicCertificationItem;
  isId: boolean;
  onPreview: (cert: PublicCertificationItem) => void;
}

export function CertificateCard({ cert, isId, onPreview }: CertificateCardProps) {
  const [copied, setCopied] = useState(false);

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

  const handleCopyId = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cert.credentialId && typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(cert.credentialId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPreview(cert);
    }
  };

  const renderIcon = () => {
    const textLower = `${cert.name} ${cert.issuer} ${cert.category || ""}`.toLowerCase();
    if (textLower.includes("cloud") || textLower.includes("aws") || textLower.includes("gcp") || textLower.includes("azure")) {
      return <Cloud className="w-3.5 h-3.5" />;
    }
    if (textLower.includes("database") || textLower.includes("sql") || textLower.includes("postgres")) {
      return <Database className="w-3.5 h-3.5" />;
    }
    if (cert.type === "COURSE") {
      return <BookOpen className="w-3.5 h-3.5" />;
    }
    if (cert.type === "BOOTCAMP") {
      return <Terminal className="w-3.5 h-3.5" />;
    }
    if (cert.type === "WORKSHOP") {
      return <GraduationCap className="w-3.5 h-3.5" />;
    }
    return <Award className="w-3.5 h-3.5" />;
  };

  const categoryLabel =
    cert.category?.trim() ||
    (cert.type === "CERTIFICATION"
      ? (isId ? "Sertifikasi Profesi" : "Professional Certification")
      : cert.type === "COURSE"
      ? (isId ? "Kursus & Spesialisasi" : "Course & Specialization")
      : cert.type === "BOOTCAMP"
      ? "Bootcamp"
      : "Workshop");

  return (
    <article
      tabIndex={0}
      role="button"
      onClick={() => onPreview(cert)}
      onKeyDown={handleKeyDown}
      aria-label={`${cert.name} - ${cert.issuer}`}
      className="cert-card flex flex-col justify-between bg-mono-surface border border-mono-border-subtle rounded-xl p-5 sm:p-6 hover:border-mono-border-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mono-accent transition-all group cursor-pointer shadow-xs motion-reduce:transition-none"
    >
      <div>
        {/* Thumbnail / Document Ribbon Top Bar */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-mono-border-subtle/60">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-md bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0">
              {renderIcon()}
            </span>
            <span className="font-sans text-xs font-semibold tracking-wide text-mono-text-muted uppercase truncate">
              {categoryLabel}
            </span>
          </div>

          {/* Status Badge */}
          {cert.doesNotExpire ? (
            <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-mono-text-secondary bg-mono-surface-muted px-2.5 py-0.5 rounded border border-mono-border-subtle shrink-0">
              {isId ? "Seumur Hidup" : "Lifetime"}
            </span>
          ) : isActive ? (
            <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/25 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span>{isId ? "Aktif" : "Active"}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-rose-700 dark:text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded border border-rose-500/25 shrink-0">
              <span>{isId ? "Kedaluwarsa" : "Expired"}</span>
            </span>
          )}
        </div>

        {/* Title & Issuer */}
        <div className="flex flex-col gap-1 mb-3.5">
          <span className="font-sans text-xs sm:text-sm font-medium text-mono-text-muted tracking-normal">
            {cert.issuer}
          </span>
          <h2 className="font-geist text-base sm:text-lg font-bold tracking-tight text-mono-text-primary group-hover:text-mono-accent transition-colors line-clamp-2 leading-snug">
            {cert.name}
          </h2>
        </div>

        {/* Credential Metadata Grid */}
        <div className="grid grid-cols-2 gap-2 py-2 px-3 mb-4 rounded-lg bg-mono-surface-muted/60 border border-mono-border-subtle/50 text-left">
          <div className="flex flex-col min-w-0">
            <span className="font-sans text-[10px] font-semibold text-mono-text-muted uppercase tracking-wider">
              {isId ? "ID Kredensial" : "Credential ID"}
            </span>
            <span className="font-sans text-xs font-semibold text-mono-text-primary truncate select-all">
              {cert.credentialId || "-"}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-sans text-[10px] font-semibold text-mono-text-muted uppercase tracking-wider">
              {cert.doesNotExpire ? (isId ? "Diterbitkan" : "Issued") : (isId ? "Masa Berlaku" : "Validity Period")}
            </span>
            <span className="font-sans text-xs font-medium text-mono-text-secondary truncate">
              {validityText}
            </span>
          </div>
        </div>

        {/* Skills / Competencies Tags */}
        {skillsList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {skillsList.slice(0, 5).map((skill, sIdx) => (
              <span
                key={sIdx}
                className="font-sans text-xs font-medium bg-mono-surface-muted text-mono-text-secondary px-2.5 py-0.5 rounded border border-mono-border-subtle/40"
              >
                {skill}
              </span>
            ))}
            {skillsList.length > 5 && (
              <span className="font-sans text-xs font-medium text-mono-text-muted px-1.5 py-0.5">
                +{skillsList.length - 5}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-mono-border-subtle/70 text-xs font-sans">
        {/* Document Action */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(cert);
          }}
          className="inline-flex items-center gap-1 text-mono-text-primary hover:text-mono-accent hover:underline underline-offset-4 transition-colors cursor-pointer font-medium"
        >
          <span>
            {cert.fileUrl
              ? isId
                ? "Dokumen PDF"
                : "PDF Document"
              : isId
              ? "Rincian Kredensial"
              : "Credential Detail"}
          </span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        {/* Verification & Copy Action */}
        <div className="flex items-center gap-3">
          {cert.credentialUrl && (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-mono-text-muted hover:text-mono-text-primary transition-colors cursor-pointer font-medium"
              title={isId ? "Buka Tautan Verifikasi Resmi" : "Open Official Verification Link"}
            >
              <span>{isId ? "Verifikasi" : "Verify"}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}

          {cert.credentialId && (
            <button
              type="button"
              onClick={handleCopyId}
              className={`inline-flex items-center gap-1 transition-colors cursor-pointer font-sans text-xs font-medium min-h-[36px] py-1 ${
                copied
                  ? "text-emerald-600 dark:text-emerald-400 font-semibold"
                  : "text-mono-text-muted hover:text-mono-text-primary"
              }`}
              title={isId ? "Salin ID Kredensial" : "Copy Credential ID"}
              aria-label={
                copied
                  ? isId
                    ? "ID Kredensial berhasil disalin"
                    : "Credential ID copied"
                  : isId
                  ? "Salin ID Kredensial"
                  : "Copy Credential ID"
              }
            >
              {copied ? (
                <>
                  <span role="status" aria-live="polite">
                    {isId ? "Tersalin!" : "Copied!"}
                  </span>
                  <Check className="w-3 h-3" />
                </>
              ) : (
                <>
                  <span>{isId ? "Salin ID" : "Copy ID"}</span>
                  <Copy className="w-3 h-3" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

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

export interface CertificateListRowProps {
  cert: PublicCertificationItem;
  isId: boolean;
  onPreview: (cert: PublicCertificationItem) => void;
}

export function CertificateListRow({
  cert,
  isId,
  onPreview,
}: CertificateListRowProps) {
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
    if (cert.type === "COURSE") return <BookOpen className="w-3.5 h-3.5" />;
    if (cert.type === "BOOTCAMP") return <Terminal className="w-3.5 h-3.5" />;
    if (cert.type === "WORKSHOP") return <GraduationCap className="w-3.5 h-3.5" />;
    return <Award className="w-3.5 h-3.5" />;
  };

  return (
    <article
      tabIndex={0}
      role="button"
      onClick={() => onPreview(cert)}
      onKeyDown={handleKeyDown}
      aria-label={`${cert.name} - ${cert.issuer}`}
      className="cert-card-list bg-mono-surface border border-mono-border-subtle rounded-xl p-4 sm:p-5 hover:border-mono-border-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mono-accent transition-all group cursor-pointer shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 motion-reduce:transition-none"
    >
      {/* Left: Icon, Issuer, Title, Status */}
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 mt-0.5">
          {renderIcon()}
        </div>
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-sans text-xs sm:text-sm font-medium text-mono-text-muted">
              {cert.issuer}
            </span>
            {cert.category && (
              <>
                <span className="text-mono-border-hover text-xs">•</span>
                <span className="font-sans text-xs font-semibold text-mono-text-muted uppercase">
                  {cert.category}
                </span>
              </>
            )}
            {cert.doesNotExpire ? (
              <span className="inline-flex items-center font-sans text-xs font-medium text-mono-text-secondary bg-mono-surface-muted px-2 py-0.2 rounded border border-mono-border-subtle">
                {isId ? "Seumur Hidup" : "Lifetime"}
              </span>
            ) : isActive ? (
              <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.2 rounded border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                {isId ? "Aktif" : "Active"}
              </span>
            ) : (
              <span className="inline-flex items-center font-sans text-xs font-medium text-rose-700 dark:text-rose-400 bg-rose-500/10 px-2 py-0.2 rounded border border-rose-500/25">
                {isId ? "Kedaluwarsa" : "Expired"}
              </span>
            )}
          </div>
          <h3 className="font-geist text-sm sm:text-base font-bold tracking-tight text-mono-text-primary group-hover:text-mono-accent transition-colors leading-snug">
            {cert.name}
          </h3>

          {skillsList.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {skillsList.slice(0, 4).map((skill, sIdx) => (
                <span
                  key={sIdx}
                  className="font-sans text-xs font-medium bg-mono-surface-muted text-mono-text-secondary px-2 py-0.5 rounded border border-mono-border-subtle/40"
                >
                  {skill}
                </span>
              ))}
              {skillsList.length > 4 && (
                <span className="font-sans text-xs font-medium text-mono-text-muted px-1">
                  +{skillsList.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Middle: ID Kredensial & Masa Berlaku */}
      <div className="flex md:flex-col items-start justify-between md:justify-center gap-2 md:gap-1 text-xs font-sans shrink-0 pl-11 md:pl-0 border-t md:border-t-0 pt-2 md:pt-0 border-mono-border-subtle/40">
        <div className="flex items-center gap-1.5">
          <span className="text-mono-text-muted font-semibold text-[10px] uppercase tracking-wider">
            {isId ? "ID:" : "ID:"}
          </span>
          <span className="font-semibold text-mono-text-primary select-all">
            {cert.credentialId || "-"}
          </span>
        </div>
        <div className="text-mono-text-secondary text-xs font-medium">
          {validityText}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3 shrink-0 self-end md:self-center text-xs font-sans pl-11 md:pl-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(cert);
          }}
          className="inline-flex items-center gap-1 text-mono-text-primary hover:text-mono-accent hover:underline underline-offset-4 transition-colors cursor-pointer font-medium"
        >
          <span>{cert.fileUrl ? (isId ? "Dokumen PDF" : "PDF Doc") : (isId ? "Rincian" : "Detail")}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>

        {cert.credentialUrl && (
          <a
            href={cert.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-mono-text-muted hover:text-mono-text-primary transition-colors cursor-pointer font-medium"
            title={isId ? "Buka Verifikasi Online" : "Verify Online"}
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
    </article>
  );
}

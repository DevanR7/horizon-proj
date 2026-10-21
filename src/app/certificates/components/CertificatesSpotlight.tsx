"use client";

import React from "react";
import {
  Award,
  ShieldCheck,
  Check,
  Copy,
  ExternalLink,
  Eye,
  FileText,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  type PublicCertificationItem,
  formatYear,
  formatDateHuman,
  getCertificationFileType,
  isRichText,
} from "../types";

export interface CertificatesSpotlightProps {
  spotlightCert: PublicCertificationItem;
  isId: boolean;
  copiedId: string | null;
  handleCopy: (idStr: string) => void;
  onPreview: (cert: PublicCertificationItem) => void;
}

export function CertificatesSpotlight({
  spotlightCert,
  isId,
  copiedId,
  handleCopy,
  onPreview,
}: CertificatesSpotlightProps) {
  const fileType = getCertificationFileType(spotlightCert.fileUrl);
  const hasRichDescription = isRichText(spotlightCert.description);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-6 sm:py-10 bg-stone-100/50 dark:bg-[#100e0c]/60 border-y border-stone-200/70 dark:border-[#2E2A27]">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto">
        <ScrollReveal direction="up" distance={24} delay={100}>
          <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#181615] p-6 sm:p-10 lg:p-12 border border-stone-200 dark:border-[#2E2A27] shadow-xl">
            {/* Ambient warm oxblood/gold back-glow */}
            <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#C29B72]/15 dark:bg-[#e9bf93]/10 blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
              {/* Spotlight Certificate Plate representation */}
              <div className="lg:col-span-5 relative group">
                <div
                  onClick={() => onPreview(spotlightCert)}
                  className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-[#1C1917] to-[#100e0c] border border-stone-200/60 dark:border-[#2E2A27] shadow-2xl p-6 flex flex-col justify-between cursor-pointer"
                >
                  {fileType === "image" ? (
                    <img
                      src={spotlightCert.fileUrl!}
                      alt={spotlightCert.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : fileType === "pdf" ? (
                    <div
                      className="absolute inset-0 opacity-20 pointer-events-none"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle at 1px 1px, rgba(239, 68, 68, 0.4) 1px, transparent 0)",
                        backgroundSize: "20px 20px",
                      }}
                    />
                  ) : (
                    <div
                      className="absolute inset-0 opacity-15 pointer-events-none"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle at 1px 1px, rgba(194, 155, 114, 0.4) 1px, transparent 0)",
                        backgroundSize: "20px 20px",
                      }}
                    />
                  )}

                  {/* Top plate badge */}
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2 bg-[#C29B72]/20 dark:bg-[#C29B72]/25 backdrop-blur-md px-3 py-1.5 rounded-lg border border-[#C29B72]/40 text-white">
                      <ShieldCheck className="w-4 h-4 text-[#e9bf93]" />
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#e9bf93] font-semibold">
                        {isId ? "Kredensial Resmi" : "Mastery Distinction"}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-stone-300 dark:text-stone-400 bg-black/40 px-2 py-0.5 rounded backdrop-blur-xs">
                      {formatYear(spotlightCert.issueDate)}
                    </span>
                  </div>

                  {/* Center typographic seal */}
                  <div className="flex flex-col items-center text-center my-auto py-4 relative z-10">
                    <div className="w-14 h-14 rounded-full bg-[#C29B72]/20 border border-[#C29B72]/40 flex items-center justify-center text-[#e9bf93] mb-3 shadow-inner">
                      <Award className="w-7 h-7" />
                    </div>
                    <h4 className="font-geist text-base sm:text-lg font-bold text-white tracking-tight line-clamp-2 px-2 drop-shadow-md">
                      {spotlightCert.name}
                    </h4>
                    <p className="text-xs text-stone-300 font-sans mt-1 drop-shadow-xs">
                      {spotlightCert.issuer}
                    </p>
                  </div>

                  {/* Bottom token info */}
                  <div className="flex justify-between items-end pt-3 border-t border-stone-800 text-[10px] font-mono relative z-10 bg-black/50 -mx-6 -mb-6 p-4 rounded-b-2xl backdrop-blur-sm">
                    <div>
                      <p className="text-stone-300 uppercase tracking-wider">
                        Reg. Token: {spotlightCert.credentialId || "CERT-VERIFIED"}
                      </p>
                      <p className="text-stone-400 mt-0.5">
                        SHA256: 8f4e91...d22b
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{isId ? "Terverifikasi" : "Verified"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Spotlight Details */}
              <div className="lg:col-span-7 flex flex-col gap-5">
                <div className="flex items-center gap-2.5 text-xs text-stone-500 dark:text-[#A8A29E]">
                  <span className="font-mono uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
                    {isId ? "Kredensial Unggulan" : "Featured Credential"}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-stone-400" />
                  <span className="font-mono uppercase tracking-wider">
                    {isId ? "Diterbitkan" : "Issued"} {formatDateHuman(spotlightCert.issueDate, isId)}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h2 className="font-geist text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1e1b19] dark:text-white leading-tight">
                    {spotlightCert.name}
                  </h2>
                  <p className="text-sm sm:text-base italic font-serif text-[#8f663c] dark:text-[#e9bf93]">
                    {spotlightCert.issuer}
                  </p>
                </div>

                {spotlightCert.description && (
                  hasRichDescription ? (
                    <div
                      className="rich-text-content text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light space-y-2"
                      dangerouslySetInnerHTML={{ __html: spotlightCert.description }}
                    />
                  ) : (
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light whitespace-pre-wrap">
                      {spotlightCert.description}
                    </p>
                  )
                )}


                {/* Verification Metadata Deck */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 my-1 border-y border-stone-200/80 dark:border-[#2E2A27]">
                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400 dark:text-stone-500">
                      Credential ID
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="font-mono text-xs font-semibold text-stone-900 dark:text-white">
                        {spotlightCert.credentialId || "N/A"}
                      </span>
                      {spotlightCert.credentialId && (
                        <button
                          type="button"
                          onClick={() => handleCopy(spotlightCert.credentialId!)}
                          className="text-stone-400 hover:text-[#C29B72] transition-colors cursor-pointer"
                          title="Salin ID"
                        >
                          {copiedId === spotlightCert.credentialId ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400 dark:text-stone-500">
                      {isId ? "Masa Berlaku" : "Validity"}
                    </span>
                    <span className="text-xs font-semibold text-[#8f663c] dark:text-[#e9bf93] flex items-center gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>
                        {spotlightCert.doesNotExpire || !spotlightCert.expiryDate
                          ? isId
                            ? "Permanen / Tanpa Kedaluwarsa"
                            : "Permanent / Does Not Expire"
                          : `${isId ? "Hingga" : "Until"} ${formatDateHuman(spotlightCert.expiryDate, isId)}`}
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-col col-span-2 sm:col-span-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-stone-400 dark:text-stone-500">
                      {isId ? "Kategori" : "Category"}
                    </span>
                    <span className="text-xs font-semibold text-stone-900 dark:text-white mt-1 truncate">
                      {spotlightCert.category || (isId ? "Umum" : "General")}
                    </span>
                  </div>
                </div>

                {/* Action Cluster */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {spotlightCert.credentialUrl ? (
                    <a
                      href={spotlightCert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md shadow-[#C29B72]/20 transition-all cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{isId ? "Verifikasi Dokumen Resmi" : "Verify Official Credential"}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => onPreview(spotlightCert)}
                    className="px-5 py-2.5 rounded-xl bg-transparent border border-stone-300 dark:border-[#2E2A27] text-stone-800 dark:text-stone-200 hover:border-[#C29B72] hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors text-xs uppercase tracking-wider font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{isId ? "Pratinjau Lembar Monograf" : "Preview Credential Folio"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

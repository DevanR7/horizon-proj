"use client";

import React from "react";
import { Award, ArrowRight, FileText, BookOpen, Terminal, GraduationCap } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  type PublicCertificationItem,
  formatYear,
  getCertificationFileType,
  stripHtml,
} from "../types";

export interface CertificateCardProps {
  cert: PublicCertificationItem;
  idx: number;
  isId: boolean;
  onPreview: (cert: PublicCertificationItem) => void;
}

export function CertificateCard({
  cert,
  idx,
  isId,
  onPreview,
}: CertificateCardProps) {
  const year = formatYear(cert.issueDate);
  const fileType = getCertificationFileType(cert.fileUrl);
  const cleanDescription = stripHtml(cert.description);
  const skillTags = cert.skills
    ? cert.skills.split(",").map((s) => s.trim())
    : [];

  return (
    <ScrollReveal direction="up" distance={20} delay={idx * 60}>
      <article className="group flex flex-col justify-between bg-white dark:bg-[#181615] rounded-2xl p-6 sm:p-7 border border-stone-200/80 dark:border-[#2E2A27] transition-all duration-300 hover:border-[#C29B72]/50 hover:shadow-xl hover:-translate-y-1 h-full">
        <div className="flex flex-col gap-4">
          {/* Header row with badge & year */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold uppercase tracking-wider border ${
                cert.type === "COURSE"
                  ? "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25"
                  : cert.type === "BOOTCAMP"
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                  : cert.type === "WORKSHOP"
                  ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25"
                  : "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25"
              }`}>
                {cert.type === "COURSE"
                  ? (isId ? "Kursus" : "Course")
                  : cert.type === "BOOTCAMP"
                  ? "Bootcamp"
                  : cert.type === "WORKSHOP"
                  ? "Workshop"
                  : (isId ? "Sertifikasi" : "Cert")}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-[#201d1b] font-mono text-[11px] text-[#8f663c] dark:text-[#e9bf93] tracking-wide border border-stone-200/60 dark:border-[#2E2A27]">
                [ {year} ] {cert.credentialId ? `· ${cert.credentialId}` : ""}
              </span>
              {cert.isFeatured && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono text-[10px] font-semibold uppercase tracking-wider border border-amber-500/25">
                  ★ {isId ? "Unggulan" : "Featured"}
                </span>
              )}
            </div>
            <div className="w-9 h-9 rounded-full bg-[#C29B72]/10 border border-[#C29B72]/20 flex items-center justify-center text-[#C29B72] dark:text-[#e9bf93] group-hover:bg-[#C29B72] group-hover:text-[#141211] transition-colors shrink-0">
              {cert.type === "COURSE" ? (
                <BookOpen className="w-4 h-4" />
              ) : cert.type === "BOOTCAMP" ? (
                <Terminal className="w-4 h-4" />
              ) : cert.type === "WORKSHOP" ? (
                <GraduationCap className="w-4 h-4" />
              ) : (
                <Award className="w-4 h-4" />
              )}
            </div>
          </div>

          {/* Image or Architectural Folio Plate representation */}
          <div
            onClick={() => onPreview(cert)}
            className="w-full aspect-[16/10] rounded-xl overflow-hidden bg-gradient-to-br from-[#1C1917] to-[#12100f] border border-stone-200/60 dark:border-[#2E2A27] relative p-4 flex flex-col justify-between select-none cursor-pointer"
          >
            {fileType === "image" ? (
              <img
                src={cert.fileUrl!}
                alt={cert.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : fileType === "pdf" ? (
              <>
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 1px 1px, rgba(239, 68, 68, 0.4) 1px, transparent 0)",
                    backgroundSize: "16px 16px",
                  }}
                />
                <div className="flex justify-between items-center relative z-10 text-[9px] font-mono text-stone-400">
                  <span className="flex items-center gap-1 text-rose-400 font-semibold">
                    <FileText className="w-3 h-3" />
                    <span>DOKUMEN RESMI PDF</span>
                  </span>
                  <span>VERIFIED LEDGER</span>
                </div>
                <div className="text-center relative z-10 my-auto py-2">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto mb-1.5 shadow-sm group-hover:scale-110 transition-transform">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="font-serif italic text-xs text-[#e9bf93] block">
                    {cert.issuer}
                  </span>
                  <span className="font-geist text-[11px] font-semibold text-white/90 line-clamp-1 mt-0.5">
                    {cert.name}
                  </span>
                </div>
                <div className="flex justify-between items-center relative z-10 text-[9px] font-mono text-stone-400 border-t border-stone-800/80 pt-1">
                  <span>ID: {cert.credentialId || "OFFICIAL"}</span>
                  <span className="text-emerald-400">● VALID PDF</span>
                </div>
              </>
            ) : (
              <>
                <div
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 1px 1px, rgba(194, 155, 114, 0.4) 1px, transparent 0)",
                    backgroundSize: "16px 16px",
                  }}
                />
                <div className="flex justify-between items-center relative z-10 text-[9px] font-mono text-stone-500">
                  <span>FOLIO SPECIMEN</span>
                  <span>VERIFIED DEPOSIT</span>
                </div>
                <div className="text-center relative z-10 my-auto py-2">
                  <span className="font-serif italic text-xs text-[#e9bf93] block">
                    {cert.issuer}
                  </span>
                  <span className="font-geist text-[11px] font-semibold text-white/90 line-clamp-1 mt-0.5">
                    {cert.name}
                  </span>
                </div>
                <div className="flex justify-between items-center relative z-10 text-[9px] font-mono text-stone-500 border-t border-stone-800/80 pt-1">
                  <span>ID: {cert.credentialId || "OFFICIAL"}</span>
                  <span className="text-emerald-400">● VALID</span>
                </div>
              </>
            )}
          </div>

          {/* Content text */}
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500">
              {cert.issuer}
            </span>
            <h3
              onClick={() => onPreview(cert)}
              className="font-geist text-base sm:text-lg font-bold text-[#1e1b19] dark:text-white group-hover:text-[#8f663c] dark:group-hover:text-[#e9bf93] transition-colors line-clamp-2 cursor-pointer"
            >
              {cert.name}
            </h3>
            {cleanDescription && (
              <p className="text-xs text-stone-600 dark:text-[#A8A29E] leading-relaxed line-clamp-3 font-light mt-1">
                {cleanDescription}
              </p>
            )}
          </div>


          {/* Skill Tags */}
          {skillTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {skillTags.slice(0, 3).map((s, sIdx) => (
                <span
                  key={sIdx}
                  className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-[#201d1b] border border-stone-200/60 dark:border-[#2E2A27] text-[10px] font-mono text-stone-600 dark:text-stone-300"
                >
                  {s}
                </span>
              ))}
              {skillTags.length > 3 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono text-stone-400">
                  +{skillTags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Card Footer */}
        <div className="pt-4 mt-5 border-t border-stone-200/80 dark:border-[#2E2A27] flex items-center justify-between">
          <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>{isId ? "Terverifikasi" : "Verified"}</span>
          </span>
          <button
            type="button"
            onClick={() => onPreview(cert)}
            className="text-xs font-semibold uppercase tracking-wider text-[#8f663c] dark:text-[#e9bf93] group-hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{isId ? "Lihat Dokumen" : "View Folio"}</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </article>
    </ScrollReveal>
  );
}

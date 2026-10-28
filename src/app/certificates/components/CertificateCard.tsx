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
          {/* Header row: clean type and year */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center flex-wrap gap-2 text-xs">
              <span className="font-medium text-stone-600 dark:text-stone-300">
                {cert.type === "COURSE"
                  ? (isId ? "Kursus" : "Course")
                  : cert.type === "BOOTCAMP"
                  ? "Bootcamp"
                  : cert.type === "WORKSHOP"
                  ? "Workshop"
                  : (isId ? "Sertifikasi" : "Sertifikasi")}
              </span>
              <span className="text-stone-300 dark:text-stone-700">·</span>
              <span className="text-stone-500 dark:text-stone-400 font-mono">
                {year}
              </span>
              {cert.isFeatured && (
                <>
                  <span className="text-stone-300 dark:text-stone-700">·</span>
                  <span className="text-amber-600 dark:text-amber-400 font-medium">
                    ★ {isId ? "Unggulan" : "Featured"}
                  </span>
                </>
              )}
            </div>
            <div className="w-8 h-8 rounded-full bg-stone-100 dark:bg-[#201d1b] flex items-center justify-center text-[#8f663c] dark:text-[#e9bf93] shrink-0">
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

          {/* Certificate visual preview */}
          <div
            onClick={() => onPreview(cert)}
            className="w-full aspect-[16/10] rounded-xl overflow-hidden bg-gradient-to-br from-[#1C1917] to-[#12100f] border border-stone-200/60 dark:border-[#2E2A27] relative p-4 flex flex-col justify-center items-center select-none cursor-pointer"
          >
            {fileType === "image" ? (
              <img
                src={cert.fileUrl!}
                alt={cert.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="text-center relative z-10 py-2">
                <div className="w-10 h-10 rounded-xl bg-stone-800/80 border border-stone-700/60 flex items-center justify-center text-[#e9bf93] mx-auto mb-2 group-hover:scale-105 transition-transform">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="font-serif italic text-xs text-stone-400 block line-clamp-1">
                  {cert.issuer}
                </span>
                <span className="text-[11px] font-semibold text-white/90 line-clamp-1 mt-0.5">
                  {cert.name}
                </span>
              </div>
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
          <span className="text-xs font-mono text-stone-400 dark:text-stone-500">
            {cert.credentialId ? `ID: ${cert.credentialId}` : ""}
          </span>
          <button
            type="button"
            onClick={() => onPreview(cert)}
            className="text-xs font-semibold uppercase tracking-wider text-[#8f663c] dark:text-[#e9bf93] group-hover:underline flex items-center gap-1 cursor-pointer ml-auto"
          >
            <span>{isId ? "Lihat Dokumen" : "View Document"}</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </article>
    </ScrollReveal>
  );
}

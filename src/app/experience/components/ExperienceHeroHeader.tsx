"use client";

import React from "react";
import { motion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import type { ProfileDTO } from "../types";

export interface ExperienceHeroHeaderProps {
  activeHeading: string;
  activeDesc: string;
  profile?: ProfileDTO | null;
  spanText: string;
  workCount: number;
  eduCount: number;
  totalCount: number;
}

export function ExperienceHeroHeader({
  activeHeading,
  activeDesc,
  profile,
  spanText,
  workCount,
  eduCount,
  totalCount,
}: ExperienceHeroHeaderProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  return (
    <section className="flex flex-col gap-5 sm:gap-6 mb-7 sm:mb-9">
      {/* Editorial Title & Subheader Container (Clean left-aligned typography) */}
      <div className="flex flex-col gap-3 max-w-3xl">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans tracking-tight text-mono-text-primary text-left leading-snug"
        >
          {activeHeading}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-3"
        >
          <p className="text-sm sm:text-base text-mono-text-secondary leading-relaxed text-left font-sans">
            {activeDesc}
          </p>
        </motion.div>
      </div>

      {/* Editorial Key Metrics Strip (Refined Monochrome Glassmorphic 4-Stat Row) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-mono-surface/85 backdrop-blur-md rounded-2xl shadow-xs border border-mono-border-subtle"
      >
        <div className="flex flex-col gap-0.5 p-3 sm:p-3.5 rounded-xl bg-mono-surface-muted/80 border border-mono-border-subtle/80">
          <span className="text-xl sm:text-2xl text-mono-text-primary tracking-tight font-bold font-sans">
            {spanText}
          </span>
          <span className="text-[11px] sm:text-xs text-mono-text-muted font-sans font-medium">
            {isId ? "Tahun Pengalaman Teknis" : "Years Technical Experience"}
          </span>
        </div>

        <div className="flex flex-col gap-0.5 p-3 sm:p-3.5 rounded-xl bg-mono-surface-muted/80 border border-mono-border-subtle/80">
          <span className="text-xl sm:text-2xl text-mono-text-primary tracking-tight font-bold font-sans">
            {workCount.toString().padStart(2, "0")}
          </span>
          <span className="text-[11px] sm:text-xs text-mono-text-muted font-sans font-medium">
            {isId ? "Peran Pengalaman Kerja" : "Work History Roles"}
          </span>
        </div>

        <div className="flex flex-col gap-0.5 p-3 sm:p-3.5 rounded-xl bg-mono-surface-muted/80 border border-mono-border-subtle/80">
          <span className="text-xl sm:text-2xl text-mono-text-primary tracking-tight font-bold font-sans">
            {eduCount.toString().padStart(2, "0")}
          </span>
          <span className="text-[11px] sm:text-xs text-mono-text-muted font-sans font-medium">
            {isId ? "Jenjang Pendidikan Formal" : "Formal Education Degrees"}
          </span>
        </div>

        <div className="flex flex-col gap-0.5 p-3 sm:p-3.5 rounded-xl bg-mono-surface-muted/80 border border-mono-border-subtle/80">
          <span className="text-xl sm:text-2xl text-mono-text-primary tracking-tight font-bold font-sans">
            {totalCount.toString().padStart(2, "0")}
          </span>
          <span className="text-[11px] sm:text-xs text-mono-text-muted font-sans font-medium">
            {isId ? "Total Rekam Jejak Sistem" : "Total Verified Milestones"}
          </span>
        </div>
      </motion.div>
    </section>
  );
}

export default ExperienceHeroHeader;

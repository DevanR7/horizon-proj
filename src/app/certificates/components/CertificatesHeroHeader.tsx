"use client";

import React from "react";
import { motion } from "motion/react";

export interface CertificatesHeroHeaderProps {
  pageHeading: string;
  pageSubheading: string;
  activeCount: number;
  totalCount: number;
  isId: boolean;
}

export function CertificatesHeroHeader({
  pageHeading,
  pageSubheading,
  activeCount,
  totalCount,
  isId,
}: CertificatesHeroHeaderProps) {
  return (
    <header className="flex flex-col gap-3 pb-6 sm:pb-8 border-b border-mono-border-subtle font-sans">
      {/* Main Title, Narrative Subtitle & Active Count Badge */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
        <div className="max-w-3xl flex flex-col gap-2.5">
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans tracking-tight text-mono-text-primary text-left leading-snug"
          >
            {pageHeading}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm sm:text-base text-mono-text-secondary leading-relaxed font-sans text-left"
          >
            {pageSubheading}
          </motion.p>
        </div>

        {/* Live Active Accredited Status Badge */}
        {totalCount > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="flex items-center gap-2 text-mono-text-secondary font-sans text-xs sm:text-sm font-medium bg-mono-surface-muted/90 px-3.5 py-2 rounded-lg border border-mono-border-subtle shrink-0 self-start lg:self-end shadow-xs"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 inline-block animate-pulse shrink-0" />
            <span>
              {activeCount}{" "}
              {isId ? "Kredensial Terakreditasi Aktif" : "Accredited Active Credentials"}
            </span>
          </motion.div>
        )}
      </div>
    </header>
  );
}

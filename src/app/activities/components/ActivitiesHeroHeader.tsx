"use client";

import React from "react";
import { motion } from "motion/react";

export interface ActivitiesHeroHeaderProps {
  pageTag?: string;
  pageHeading: string;
  pageSubheading: string;
  isId: boolean;
}

export function ActivitiesHeroHeader({
  pageTag,
  pageHeading,
  pageSubheading,
  isId,
}: ActivitiesHeroHeaderProps) {
  return (
    <header className="flex flex-col gap-3 pb-6 sm:pb-8 border-b border-mono-border-subtle font-sans">
      <div className="flex flex-col gap-2 max-w-3xl">
        {pageTag && (
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="font-mono text-xs uppercase tracking-widest text-mono-text-muted"
          >
            {pageTag}
          </motion.span>
        )}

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
          className="text-sm sm:text-base text-mono-text-secondary leading-relaxed font-sans text-left mt-0.5"
        >
          {pageSubheading}
        </motion.p>
      </div>
    </header>
  );
}

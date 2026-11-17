"use client";

import React from "react";
import { motion } from "motion/react";

interface ContactHeroHeaderProps {
  activeHeading: string;
  activeDesc: string;
}

export function ContactHeroHeader({
  activeHeading,
  activeDesc,
}: ContactHeroHeaderProps) {
  return (
    <div className="flex flex-col gap-3.5 sm:gap-4 max-w-5xl mb-8 sm:mb-12">
      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="text-3xl sm:text-4xl md:text-5xl font-bold font-sans tracking-tight text-mono-text-primary leading-[1.15]"
      >
        {activeHeading}
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="text-base sm:text-lg text-mono-text-secondary leading-relaxed font-sans"
      >
        {activeDesc}
      </motion.p>
    </div>
  );
}

export default ContactHeroHeader;

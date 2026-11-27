"use client";

import React from "react";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { GsapReveal, GsapMaskReveal } from "@/components/ui/GsapReveal";
import { stripHtml } from "@/lib/utils";

interface ContactHeroHeaderProps {
  activeHeading: string;
  activeDesc: string;
  isId: boolean;
}

export function ContactHeroHeader({
  activeHeading,
  activeDesc,
  isId,
}: ContactHeroHeaderProps) {
  return (
    <header className="flex flex-col gap-5 mb-10 sm:mb-12">
      <div className="max-w-4xl">
        <GsapReveal delay={0} yOffset={10} duration={0.48}>
          <span className="font-sans font-semibold text-xs text-sky-700 dark:text-sky-400 uppercase tracking-wider block mb-3">
            {isId ? "Kantor Komunikasi Langsung" : "Direct Communication Desk"}
          </span>
        </GsapReveal>

        <GsapMaskReveal delay={0.04} duration={0.68}>
          <h1 className="font-geist text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] mb-4">
            {activeHeading}
          </h1>
        </GsapMaskReveal>

        {activeDesc && stripHtml(activeDesc).trim() && (
          <GsapReveal delay={0.1} yOffset={12} duration={0.56}>
            <RichTextContent
              content={activeDesc}
              defaultAlign="left"
              hyphenatePlain={false}
              lang={isId ? "id" : "en"}
              className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-3xl"
            />
          </GsapReveal>
        )}
      </div>
    </header>
  );
}

export default ContactHeroHeader;

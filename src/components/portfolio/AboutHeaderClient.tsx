"use client";

import React from "react";
import { useLanguage, T } from "@/context/LanguageContext";
import { PageHeaderItem } from "@/lib/page-headers-types";
import { FileText } from "lucide-react";
import { PublicPageHeader } from "@/components/portfolio/ui";

interface AboutHeaderClientProps {
  header?: PageHeaderItem;
  cvUrl?: string | null;
  email?: string | null;
  profileBio?: string | null;
}

export function AboutHeaderClient({
  header,
  cvUrl,
  profileBio,
}: AboutHeaderClientProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const defaultTag = isId ? "Pilar & Kapabilitas" : "Ethos & Capabilities";
  const defaultHeading = isId
    ? "Menjembatani analisis sistem, teknologi modern, dan strategi pertumbuhan bisnis."
    : "Bridging systems analysis, modern technology, and business growth strategy.";
  const defaultDesc = isId
    ? (header?.subheadingId || header?.subheading || profileBio || "Profesional multidisiplin yang berspesialisasi dalam analisis sistem, rekayasa web modern, dan strategi pertumbuhan digital.")
    : (header?.subheading || profileBio || "Multidisciplinary professional specializing in systems analysis, modern web engineering, and digital growth strategy.");

  const activeTag = isId ? (header?.tagId || header?.tag || defaultTag) : (header?.tag || defaultTag);
  const activeHeading = isId ? (header?.headingId || header?.heading || defaultHeading) : (header?.heading || defaultHeading);
  const activeDesc = defaultDesc;

  return (
    <PublicPageHeader
      tag={activeTag}
      title={activeHeading}
      description={activeDesc}
      actions={
        cvUrl ? (
          <a
            href={cvUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C29B72]/15 hover:bg-[#C29B72]/25 dark:bg-[#C29B72]/20 dark:hover:bg-[#C29B72]/30 text-[#8f663c] dark:text-[#e9bf93] border border-[#C29B72]/30 text-xs font-sans font-medium transition-all"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>
              <T k="aboutPage.downloadCv" fallback="Download Verified CV (PDF)" />
            </span>
          </a>
        ) : undefined
      }
    />
  );
}

export default AboutHeaderClient;

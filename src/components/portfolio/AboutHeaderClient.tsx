"use client";

import React from "react";
import { useLanguage, T } from "@/context/LanguageContext";
import { PageHeaderItem } from "@/lib/page-headers-types";
import { FileText } from "lucide-react";
import { PublicPageHeader } from "@/components/portfolio/ui";
import { PublicCvActionButton, usePublicCv } from "@/components/portfolio/PublicCvSelectorModal";

interface AboutHeaderClientProps {
  header?: PageHeaderItem;
  cvUrl?: string | null;
  email?: string | null;
  profileBio?: string | null;
}

export function AboutHeaderClient({
  header,
  profileBio,
}: AboutHeaderClientProps) {
  const { language } = useLanguage();
  const { hasCv } = usePublicCv();
  const isId = language === "id";

  const defaultTag = isId ? "Profil & Prinsip Kerja" : "Profile & Work Ethic";
  const defaultHeading = isId
    ? "Ketelitian analisis Sistem Informasi yang dipadukan dengan kepekaan visual multimedia dan eksekusi tuntas."
    : "Information Systems rigor paired with multimedia craft and disciplined execution.";
  const defaultDesc = isId
    ? (header?.subheadingId || header?.subheading || profileBio || "Lulusan S1 Sistem Informasi (Cum Laude, IPK 3,93) dan pemegang sertifikasi BNSP 3D Illustration Artist yang membangun sistem ERP terstruktur, aplikasi web full-stack, serta antarmuka pengguna yang jernih dan terukur.")
    : (header?.subheading || profileBio || "Information Systems graduate (Cum Laude, GPA 3.93) and BNSP-certified 3D visual practitioner building structured ERP platforms, full-stack web applications, and clear user interfaces.");

  const activeTag = isId ? (header?.tagId || header?.tag || defaultTag) : (header?.tag || defaultTag);
  const activeHeading = isId ? (header?.headingId || header?.heading || defaultHeading) : (header?.heading || defaultHeading);
  const activeDesc = defaultDesc;

  return (
    <PublicPageHeader
      tag={activeTag}
      title={activeHeading}
      description={activeDesc}
      actions={
        hasCv ? (
          <PublicCvActionButton className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-sky-500/10 hover:bg-sky-500/20 dark:bg-sky-500/20 dark:hover:bg-sky-500/30 text-sky-800 dark:text-sky-300 border border-sky-500/30 hover:border-sky-500/50 active:scale-[0.985] motion-reduce:transform-none text-xs font-sans font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              <T k="aboutPage.downloadCv" fallback="Download Verified CV (PDF)" />
            </span>
          </PublicCvActionButton>
        ) : undefined
      }
    />
  );
}

export default AboutHeaderClient;

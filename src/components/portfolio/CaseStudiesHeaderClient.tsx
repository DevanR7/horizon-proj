"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { PageHeaderItem } from "@/lib/page-headers-types";
import { PublicPageHeader } from "@/components/portfolio/ui";

interface CaseStudiesHeaderClientProps {
  header?: PageHeaderItem;
  totalCount?: number;
}

export function CaseStudiesHeaderClient({
  header,
  totalCount,
}: CaseStudiesHeaderClientProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const defaultTag = isId ? "Koleksi Karya & Portofolio" : "Selected Works & Showcase";
  const defaultHeading = isId
    ? "Dirancang untuk dampak nyata. Direkayasa dengan presisi tinggi."
    : "Crafted for real-world impact. Engineered with precision.";
  const defaultDesc = isId
    ? "Eksibisi terkurasi dari sistem aplikasi web, kampanye pemasaran digital, dan prototipe antarmuka interaktif teruji."
    : "A curated exhibition of web systems, digital marketing campaigns, and creative prototypes engineered for measurable impact.";

  const activeTag = isId ? (header?.tagId || header?.tag || defaultTag) : (header?.tag || defaultTag);
  const activeHeading = isId ? (header?.headingId || header?.heading || defaultHeading) : (header?.heading || defaultHeading);
  const activeDesc = isId ? (header?.subheadingId || header?.subheading || defaultDesc) : (header?.subheading || defaultDesc);

  return (
    <PublicPageHeader
      tag={activeTag}
      title={activeHeading}
      description={activeDesc}
      metadata={
        typeof totalCount === "number" && totalCount > 0 ? (
          <span className="uppercase tracking-wider">
            {isId ? `${totalCount} Proyek Terkurasi` : `${totalCount} Curated Works`}
          </span>
        ) : undefined
      }
    />
  );
}

export default CaseStudiesHeaderClient;

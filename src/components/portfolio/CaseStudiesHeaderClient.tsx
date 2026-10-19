"use client";

import React from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage } from "@/context/LanguageContext";
import { PageHeaderItem } from "@/lib/page-headers-types";

interface CaseStudiesHeaderClientProps {
  header?: PageHeaderItem;
  totalCount?: number;
}

export function CaseStudiesHeaderClient({
  header,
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
    <ScrollReveal direction="up" distance={20} delay={0}>
      <div className="mb-8 sm:mb-10">
        <span className="font-geist font-semibold text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-widest block mb-3">
          {activeTag}
        </span>
        <div className="max-w-3xl">
          <h1 className="font-geist text-3xl sm:text-4xl lg:text-5xl 2xl:text-6xl font-bold tracking-tight text-[#1e1b19] dark:text-[#F5F2EB] leading-[1.12] mb-4">
            {activeHeading}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed">
            {activeDesc}
          </p>
        </div>
      </div>
    </ScrollReveal>
  );
}

export default CaseStudiesHeaderClient;

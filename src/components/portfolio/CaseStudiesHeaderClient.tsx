"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "@/context/LanguageContext";
import { PageHeaderItem } from "@/lib/page-headers-types";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { GsapReveal, GsapMaskReveal } from "@/components/ui/GsapReveal";
import { stripHtml } from "@/lib/utils";

interface CaseStudiesHeaderClientProps {
  header?: PageHeaderItem;
  totalCount?: number;
  coreCount?: number;
  categoryCount?: number;
  techCount?: number;
}

function ProjectKpiCounter({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const obj = { current: 0 };
      el.textContent = "0";
      gsap.to(obj, {
        current: value,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${Math.round(obj.current)}`;
        },
      });
    });

    return () => {
      mm.revert();
      if (el) el.textContent = `${value}`;
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}

export function CaseStudiesHeaderClient({
  header,
  totalCount = 0,
  coreCount = 0,
  categoryCount = 0,
  techCount = 0,
}: CaseStudiesHeaderClientProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const defaultTag = isId ? "Karya & Sistem Produksi" : "Selected Works & Systems";
  const defaultHeading = isId
    ? "Sistem web produksi dan platform operasional B2B yang dirancang hingga tuntas."
    : "Production web platforms and B2B operational systems built end to end.";
  const defaultDesc = isId
    ? "Implementasi nyata di dunia industri, mulai dari arsitektur ERP terpusat dengan 40 modul dan lebih dari 100 tabel relasional hingga sistem reservasi dan pembayaran terintegrasi."
    : "Real-world implementations spanning a 40-module enterprise ERP architecture with over 100 relational tables and an automated reservation and payment platform.";

  const activeTag = isId ? (header?.tagId || header?.tag || defaultTag) : (header?.tag || defaultTag);
  const activeHeading = isId ? (header?.headingId || header?.heading || defaultHeading) : (header?.heading || defaultHeading);
  const activeDesc = isId ? (header?.subheadingId || header?.subheading || defaultDesc) : (header?.subheading || defaultDesc);

  const hasMetrics = totalCount > 0;

  return (
    <header className="flex flex-col gap-6 sm:gap-8 mb-8 sm:mb-10">
      <div>
        <GsapReveal delay={0} yOffset={12} duration={0.55}>
          {activeTag && (
            <span className="font-geist font-semibold text-xs text-sky-700 dark:text-sky-400 uppercase tracking-wider block mb-3">
              {activeTag}
            </span>
          )}
        </GsapReveal>

        <div className="max-w-4xl">
          <GsapMaskReveal delay={0.04} duration={0.7}>
            <h1 className="font-geist text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] mb-4">
              {activeHeading}
            </h1>
          </GsapMaskReveal>

          {activeDesc && stripHtml(activeDesc).trim() && (
            <GsapReveal delay={0.1} yOffset={14} duration={0.62}>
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
      </div>

      {/* Editorial KPI Summary Strip matching /experience */}
      {hasMetrics && (
        <GsapReveal delay={0.14} yOffset={14} duration={0.6}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 md:gap-y-0 py-4 sm:py-5 border-y border-mono-border-subtle md:divide-x md:divide-mono-border-subtle">
            <div className="flex flex-col gap-0.5 pr-4 md:px-6 md:first:pl-0">
              <ProjectKpiCounter
                value={totalCount}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              />
              <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
                {isId ? "Proyek Terkurasi" : "Curated Works"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5 pl-4 md:px-6">
              <ProjectKpiCounter
                value={coreCount}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              />
              <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
                {isId ? "Karya Unggulan Core" : "Featured Flagship"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5 pr-4 md:px-6">
              <ProjectKpiCounter
                value={categoryCount}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              />
              <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
                {isId ? "Domain & Kategori" : "System Domains"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5 pl-4 md:px-6 md:last:pr-0">
              <ProjectKpiCounter
                value={techCount}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-sky-700 dark:text-sky-400"
              />
              <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
                {isId ? "Ragam Teknologi" : "Technologies Used"}
              </span>
            </div>
          </div>
        </GsapReveal>
      )}
    </header>
  );
}

export default CaseStudiesHeaderClient;

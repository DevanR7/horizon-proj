"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { GsapReveal, GsapMaskReveal } from "@/components/ui/GsapReveal";
import { stripHtml } from "@/lib/utils";

export interface CertificatesHeroHeaderProps {
  pageTag?: string;
  pageHeading: string;
  pageSubheading: string;
  totalCount: number;
  activeCount: number;
  lifetimeCount: number;
  issuerCount: number;
  isId: boolean;
}

function MetricCounter({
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

export function CertificatesHeroHeader({
  pageTag,
  pageHeading,
  pageSubheading,
  totalCount,
  activeCount,
  lifetimeCount,
  issuerCount,
  isId,
}: CertificatesHeroHeaderProps) {
  const { language } = useLanguage();
  const hasRealData = totalCount > 0;
  const resolvedTag =
    pageTag?.trim() || (isId ? "Sertifikasi, Kompetensi & HAKI" : "Verified Credentials & HAKI");

  return (
    <header className="flex flex-col gap-6 sm:gap-8 mb-6 sm:mb-8">
      <div className="max-w-4xl">
        <GsapReveal delay={0} yOffset={10} duration={0.5}>
          <span className="font-sans font-semibold text-xs text-sky-700 dark:text-sky-400 uppercase tracking-wider block mb-3">
            {resolvedTag}
          </span>
        </GsapReveal>

        <GsapMaskReveal delay={0.04} duration={0.68}>
          <h1 className="font-geist text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] mb-4">
            {pageHeading}
          </h1>
        </GsapMaskReveal>

        {pageSubheading && stripHtml(pageSubheading).trim() && (
          <GsapReveal delay={0.1} yOffset={12} duration={0.58}>
            <RichTextContent
              content={pageSubheading}
              defaultAlign="left"
              hyphenatePlain={false}
              lang={language === "id" ? "id" : "en"}
              className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-3xl"
            />
          </GsapReveal>
        )}
      </div>

      {/* Real-Data Credential Summary Strip (Zero Nested Boxes) */}
      {hasRealData && (
        <GsapReveal delay={0.14} yOffset={12} duration={0.56}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-10 gap-y-5 py-2 sm:py-3">
            <div className="flex flex-col gap-0.5">
              <MetricCounter
                value={totalCount}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              />
              <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
                {isId ? "Total Kredensial" : "Total Credentials"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <MetricCounter
                value={activeCount}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              />
              <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
                {isId ? "Status Aktif" : "Currently Active"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <MetricCounter
                value={lifetimeCount}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              />
              <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
                {isId ? "Berlaku Permanen" : "Lifetime Validity"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <MetricCounter
                value={issuerCount}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-sky-700 dark:text-sky-400"
              />
              <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
                {isId ? "Institusi Penerbit" : "Issuing Bodies"}
              </span>
            </div>
          </div>
        </GsapReveal>
      )}
    </header>
  );
}

export default CertificatesHeroHeader;

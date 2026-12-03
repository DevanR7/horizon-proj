"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { GsapReveal, GsapMaskReveal } from "@/components/ui/GsapReveal";
import { stripHtml } from "@/lib/utils";
import type { ProfileDTO } from "../types";

export interface ExperienceHeroHeaderProps {
  activeTag?: string;
  activeHeading: string;
  activeDesc: string;
  profile?: ProfileDTO | null;
  spanText: string;
  spanSubtitle?: string;
  workCount: number;
  eduCount: number;
  totalCount: number;
}

function parseLeadingMetric(raw: string): { value: number; suffix: string } | null {
  const match = raw.trim().match(/^(\d+)(.*)$/);
  if (!match) return null;
  return {
    value: Number.parseInt(match[1], 10),
    suffix: match[2] || "",
  };
}

function MetricValueCounter({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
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
      el.textContent = `0${suffix}`;
      gsap.to(obj, {
        current: value,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${Math.round(obj.current)}${suffix}`;
        },
      });
    });

    return () => {
      mm.revert();
      if (el) el.textContent = `${value}${suffix}`;
    };
  }, [value, suffix]);

  return (
    <span ref={ref} className={className}>
      {`${value}${suffix}`}
    </span>
  );
}

export function ExperienceHeroHeader({
  activeTag,
  activeHeading,
  activeDesc,
  spanText,
  spanSubtitle,
  workCount,
  eduCount,
  totalCount,
}: ExperienceHeroHeaderProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const tag = activeTag?.trim() || (isId ? "Rekam Jejak & Fondasi" : "Track Record & Foundations");
  const parsedSpan = parseLeadingMetric(spanText);

  return (
    <header className="flex flex-col gap-6 sm:gap-8 mb-7 sm:mb-9">
      <div>
        <GsapReveal delay={0} yOffset={12} duration={0.55}>
          <span className="font-geist font-semibold text-xs text-sky-700 dark:text-sky-400 uppercase tracking-wider block mb-3">
            {tag}
          </span>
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

      {/* Editorial Clean Metrics Strip with GSAP Count-Up */}
      <GsapReveal delay={0.14} yOffset={14} duration={0.6}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 sm:gap-x-10 gap-y-5 py-2 sm:py-3">
          <div className="flex flex-col gap-0.5">
            {parsedSpan ? (
              <MetricValueCounter
                value={parsedSpan.value}
                suffix={parsedSpan.suffix}
                className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
              />
            ) : (
              <span className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {spanText}
              </span>
            )}
            <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
              {spanSubtitle || (isId ? "Rentang Pengalaman Kerja" : "Career Experience Span")}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <MetricValueCounter
              value={workCount}
              className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
            />
            <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
              {isId ? "Peran & Kolaborasi" : "Professional Roles"}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <MetricValueCounter
              value={eduCount}
              className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white"
            />
            <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
              {isId ? "Pendidikan Formal" : "Academic Milestones"}
            </span>
          </div>

          <div className="flex flex-col gap-0.5">
            <MetricValueCounter
              value={totalCount}
              className="font-geist tabular-nums text-2xl sm:text-3xl font-bold tracking-tight text-sky-700 dark:text-sky-400"
            />
            <span className="text-xs font-sans font-medium text-slate-600 dark:text-slate-400">
              {isId ? "Total Rekam Jejak" : "Total Verified Entries"}
            </span>
          </div>
        </div>
      </GsapReveal>
    </header>
  );
}

export default ExperienceHeroHeader;

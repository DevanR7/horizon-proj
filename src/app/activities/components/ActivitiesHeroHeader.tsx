"use client";

import React from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface ActivitiesHeroHeaderProps {
  pageTag: string;
  pageHeading: string;
  pageSubheading: string;
  activitiesCount: number;
  isId: boolean;
}

export function ActivitiesHeroHeader({
  pageTag,
  pageHeading,
  pageSubheading,
  activitiesCount,
  isId,
}: ActivitiesHeroHeaderProps) {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-6 sm:pt-10 pb-8 sm:pb-12 max-w-7xl 2xl:max-w-[1440px] mx-auto">
      <ScrollReveal direction="up" distance={16} delay={40}>
        <div className="flex flex-col gap-6 sm:gap-8">
          {/* Top metadata strip - Clean, minimalist typography */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-stone-200/80 dark:border-[#2E2A27]">
            <span className="font-geist font-semibold text-xs uppercase tracking-[0.2em] text-[#8f663c] dark:text-[#e9bf93]">
              {pageTag}
            </span>

            {activitiesCount > 0 && (
              <span className="font-mono text-xs uppercase tracking-wider text-stone-500 dark:text-[#A8A29E]">
                {isId
                  ? `${activitiesCount} Kegiatan & Keterlibatan Terdata`
                  : `${activitiesCount} Documented Activities & Engagements`}
              </span>
            )}
          </div>

          {/* Title & Narrative split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-baseline">
            <div className="lg:col-span-8 flex flex-col gap-3">
              <h1 className="font-geist text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1e1b19] dark:text-white leading-[1.1]">
                {pageHeading.includes("&") ? (
                  <>
                    <span>{pageHeading.split("&")[0].trim()}</span>{" "}
                    <br className="hidden sm:inline" />
                    <span className="italic font-serif font-normal text-[#8f663c] dark:text-[#e9bf93]">
                      & {pageHeading.split("&")[1].trim()}
                    </span>
                  </>
                ) : (
                  pageHeading
                )}
              </h1>
            </div>

            <div className="lg:col-span-4 flex flex-col justify-end">
              <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light">
                {pageSubheading}
              </p>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default ActivitiesHeroHeader;

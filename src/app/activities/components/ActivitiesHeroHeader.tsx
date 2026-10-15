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
      <ScrollReveal direction="up" distance={20} delay={50}>
        <div className="flex flex-col gap-6 sm:gap-8">
          {/* Top metadata strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-stone-200/80 dark:border-[#2E2A27]">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C29B72] dark:bg-[#e9bf93] inline-block animate-pulse" />
              <span className="font-mono text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
                {pageTag}
              </span>
              <span className="text-stone-300 dark:text-stone-700">/</span>
              <span className="font-mono text-xs uppercase tracking-wider text-stone-500 dark:text-[#A8A29E]">
                {isId ? "FOLIO PUBLIK RESMI" : "OFFICIAL PUBLIC FOLIO"}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-[#A8A29E] font-mono">
              <span className="uppercase tracking-wider">
                {activitiesCount > 0
                  ? isId
                    ? `${activitiesCount} Kegiatan Terdata`
                    : `${activitiesCount} Registered Activities`
                  : isId
                  ? "Registri Siap"
                  : "Registry Ready"}
              </span>
              <span className="text-stone-300 dark:text-stone-700">/</span>
              <span className="uppercase tracking-wider text-[#8f663c] dark:text-[#e9bf93] font-medium">
                {isId ? "Status Ledger: Sinkron" : "Ledger Status: In Sync"}
              </span>
            </div>
          </div>

          {/* Title & Narrative split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-baseline">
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

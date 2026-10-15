"use client";

import React from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export interface ActivitiesImpactRibbonProps {
  metrics: {
    total: number;
    uniqueOrgs: number;
    activeCount: number;
    timeSpanLabel: string;
  };
  isId: boolean;
}

export function ActivitiesImpactRibbon({
  metrics,
  isId,
}: ActivitiesImpactRibbonProps) {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-4 sm:py-6 max-w-7xl 2xl:max-w-[1440px] mx-auto">
      <ScrollReveal direction="up" distance={20} delay={70}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 bg-white dark:bg-[#181615] p-5 sm:p-7 rounded-3xl border border-stone-200/80 dark:border-[#2E2A27] shadow-md">
          {/* Metric 1: Total Activities */}
          <div className="flex flex-col gap-1 pr-4 border-r border-stone-200/60 dark:border-[#2E2A27]">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500 font-semibold">
              {isId ? "TOTAL REKAM JEJAK" : "TOTAL INITIATIVES"}
            </span>
            <div className="font-geist text-2xl sm:text-3xl font-bold text-[#8f663c] dark:text-[#e9bf93] tracking-tight">
              {metrics.total} {isId ? "Aktivitas" : "Records"}
            </div>
            <span className="text-[11px] text-stone-500 dark:text-[#A8A29E] font-light">
              {isId ? "Tercatat resmi dalam sistem" : "Registered in official database"}
            </span>
          </div>

          {/* Metric 2: Organizations Count */}
          <div className="flex flex-col gap-1 pr-4 lg:border-r border-stone-200/60 dark:border-[#2E2A27]">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500 font-semibold">
              {isId ? "LEMBAGA & ORGANISASI" : "ORGANIZATIONS"}
            </span>
            <div className="font-geist text-2xl sm:text-3xl font-bold text-[#8f663c] dark:text-[#e9bf93] tracking-tight">
              {metrics.uniqueOrgs} {isId ? "Lembaga" : "Entities"}
            </div>
            <span className="text-[11px] text-stone-500 dark:text-[#A8A29E] font-light">
              {isId ? "Organisasi & entitas mitra" : "Partner organizations & bodies"}
            </span>
          </div>

          {/* Metric 3: Active Status */}
          <div className="flex flex-col gap-1 pr-4 border-r border-stone-200/60 dark:border-[#2E2A27] pt-3 lg:pt-0 border-t lg:border-t-0">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500 font-semibold">
              {isId ? "PERAN AKTIF" : "CURRENTLY ACTIVE"}
            </span>
            <div className="font-geist text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight flex items-center gap-2">
              <span>{metrics.activeCount}</span>
              {metrics.activeCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
            </div>
            <span className="text-[11px] text-stone-500 dark:text-[#A8A29E] font-light">
              {isId ? "Sedang berjalan saat ini" : "Ongoing responsibilities"}
            </span>
          </div>

          {/* Metric 4: Dedication Span */}
          <div className="flex flex-col gap-1 pt-3 lg:pt-0 border-t lg:border-t-0">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500 font-semibold">
              {isId ? "RENTANG TAHUN" : "TIMELINE SPAN"}
            </span>
            <div className="font-geist text-2xl sm:text-3xl font-bold text-[#8f663c] dark:text-[#e9bf93] tracking-tight">
              {metrics.timeSpanLabel}
            </div>
            <span className="text-[11px] text-stone-500 dark:text-[#A8A29E] font-light">
              {isId ? "Tahun keterlibatan aktif" : "Years of active involvement"}
            </span>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

"use client";

import React from "react";
import {
  Sparkles,
  Building2,
  MapPin,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { type PublicActivityItem, formatDateRange, stripHtml } from "../types";

export interface ActivitiesSpotlightProps {
  spotlightActivity: PublicActivityItem;
  isId: boolean;
  onPreview: (activity: PublicActivityItem) => void;
}

export function ActivitiesSpotlight({
  spotlightActivity,
  isId,
  onPreview,
}: ActivitiesSpotlightProps) {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-6 sm:py-8 max-w-7xl 2xl:max-w-[1440px] mx-auto">
      <ScrollReveal direction="up" distance={20} delay={80}>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-white to-stone-50 dark:from-[#181615] dark:via-[#181615] dark:to-[#12100f] p-6 sm:p-8 lg:p-10 border border-[#C29B72]/40 dark:border-[#C29B72]/30 shadow-xl">
          {/* Subtle warm glow background */}
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-[#C29B72]/10 blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="flex flex-col gap-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50 text-[11px] font-semibold font-mono flex items-center gap-1.5 shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isId ? "SOROTAN UNGGULAN" : "FEATURED LEADERSHIP"}</span>
                </span>

                {spotlightActivity.isCurrent && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 text-[11px] font-semibold font-mono flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{isId ? "Aktif Berlangsung" : "Currently Active"}</span>
                  </span>
                )}

                <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
                  {formatDateRange(
                    spotlightActivity.startDate,
                    spotlightActivity.endDate,
                    spotlightActivity.isCurrent,
                    isId
                  )}
                </span>
              </div>

              <h2 className="font-geist text-2xl sm:text-3xl font-bold text-[#1e1b19] dark:text-white leading-tight">
                {spotlightActivity.title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 dark:text-stone-300">
                <span className="font-semibold text-[#8f663c] dark:text-[#e9bf93] flex items-center gap-1.5 text-sm">
                  <Building2 className="w-4 h-4" />
                  {spotlightActivity.organization}
                </span>

                {spotlightActivity.role && (
                  <>
                    <span className="text-stone-300 dark:text-stone-700">•</span>
                    <span className="font-medium text-stone-700 dark:text-stone-200">
                      {spotlightActivity.role}
                    </span>
                  </>
                )}

                {spotlightActivity.location && (
                  <>
                    <span className="text-stone-300 dark:text-stone-700">•</span>
                    <span className="flex items-center gap-1 text-stone-400">
                      <MapPin className="w-3.5 h-3.5 text-[#C29B72]" />
                      {spotlightActivity.location}
                    </span>
                  </>
                )}
              </div>

              {spotlightActivity.description && stripHtml(spotlightActivity.description) && (
                <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light mt-1 line-clamp-3">
                  {stripHtml(spotlightActivity.description)}
                </p>
              )}
            </div>

            <div className="flex lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-3 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-stone-200/60 dark:border-[#2E2A27]">
              <button
                type="button"
                onClick={() => onPreview(spotlightActivity)}
                className="px-5 py-2.5 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#C29B72]/20 flex items-center gap-1.5 cursor-pointer"
              >
                <span>{isId ? "Lihat Detail" : "View Details"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {spotlightActivity.linkUrl && (
                <a
                  href={spotlightActivity.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-stone-100 dark:bg-[#201d1b] text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white text-xs font-medium flex items-center gap-1.5 border border-stone-200/80 dark:border-[#2E2A27] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isId ? "Dokumentasi" : "Documentation"}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

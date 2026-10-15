"use client";

import React from "react";
import { UserCheck, Sparkles, Briefcase, Globe, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileStatsCardsProps {
  name: string;
  titlesCount: number;
  hasAvatar: boolean;
  hasCv: boolean;
  email?: string | null;
  phone?: string | null;
  availability?: string | null;
  location?: string | null;
}

export function ProfileStatsCards({
  name,
  titlesCount,
  hasAvatar,
  hasCv,
  email,
  phone,
  availability,
  location,
}: ProfileStatsCardsProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  // Calculate completeness percentage (8 items)
  const items = [
    Boolean(name),
    titlesCount > 0,
    hasAvatar,
    hasCv,
    Boolean(email),
    Boolean(phone),
    Boolean(location),
    Boolean(availability),
  ];
  const filledCount = items.filter(Boolean).length;
  const percent = Math.round((filledCount / items.length) * 100);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-4.5 font-sans">
      {/* 1. Completeness Score */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-5 shadow-xs hover:border-[#800020]/30 transition-all flex flex-col justify-between min-h-[148px]">
        <div className="flex items-start justify-between w-full gap-3">
          <div className="space-y-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-[#a1a1aa] font-semibold">
              {pDict.statCompletenessTitle}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-geist text-zinc-900 dark:text-white tracking-tight">
                {percent}%
              </span>
              <span
                className={cn(
                  "text-xs font-medium",
                  percent >= 80
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                )}
              >
                {percent >= 80 ? pDict.statCompletenessVeryGood : pDict.statCompletenessNeedFill}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        {/* Mini Progress Bar */}
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70">
          <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#800020] to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-2">
            <span>
              {pDict.statCompletenessAttrs
                .replace("{filled}", String(filledCount))
                .replace("{total}", "8")}
            </span>
            <span>{hasCv ? pDict.statCvUploaded : pDict.statNoCv}</span>
          </div>
        </div>
      </div>

      {/* 2. Active Titles / Headlines */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-5 shadow-xs hover:border-[#800020]/30 transition-all flex flex-col justify-between min-h-[148px]">
        <div className="flex items-start justify-between w-full gap-3">
          <div className="space-y-2 min-w-0 pr-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-[#a1a1aa] font-semibold">
              {pDict.statTitlesTitle}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-geist text-zinc-900 dark:text-white tracking-tight">
                {titlesCount}
              </span>
              <span className="text-xs text-[#800020] dark:text-[#ffb2b6] font-medium">
                {pDict.statTitlesRegistered}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px] text-zinc-500 dark:text-[#a1a1aa]">
          <span>{pDict.statRotationHero}</span>
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {titlesCount > 1 ? pDict.statStaggeredText : pDict.statStaticText}
          </span>
        </div>
      </div>

      {/* 3. Availability Status */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-5 shadow-xs hover:border-emerald-500/30 transition-all flex flex-col justify-between min-h-[148px]">
        <div className="flex items-start justify-between w-full gap-3">
          <div className="space-y-1.5 min-w-0 pr-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-[#a1a1aa] font-semibold">
              {pDict.statAvailabilityTitle}
            </span>
            <div className="text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {availability || pDict.statAvailabilityNotSet}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">
              {pDict.statLocationPrefix} {location || "Indonesia"}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px] text-zinc-500 dark:text-[#a1a1aa]">
          <span>{pDict.statAvailabilityStatus}</span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {pDict.statLiveOpen}
          </span>
        </div>
      </div>

      {/* 4. Public Pages Linked */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-5 shadow-xs hover:border-sky-500/30 transition-all flex flex-col justify-between min-h-[148px]">
        <div className="flex items-start justify-between w-full gap-3">
          <div className="space-y-1.5 min-w-0 pr-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-[#a1a1aa] font-semibold">
              {pDict.statPagesLinkedTitle}
            </span>
            <div className="text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {pDict.statHomeAndAbout}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">
              {pDict.statPagesSyncDesc}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/40 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-[#a1a1aa]">{pDict.statPublicPreview}</span>
          <Link
            href="/about"
            target="_blank"
            className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline flex items-center gap-1"
          >
            {pDict.statOpenAbout} <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

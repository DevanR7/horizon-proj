import React from "react";
import { Cpu, CheckCircle2, Award, Globe, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem } from "../types";

interface PillarsStatsCardsProps {
  pillars: PillarItem[];
  filteredCount: number;
}

export function PillarsStatsCards({
  pillars,
  filteredCount,
}: PillarsStatsCardsProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;
  const totalPillars = pillars.length;

  // Calculate total key specifications across all pillars
  const totalSpecs = pillars.reduce((acc, p) => {
    if (!p.specs) return acc;
    return acc + p.specs.split(",").filter((s) => s.trim().length > 0).length;
  }, 0);

  // Top pillar (lowest order)
  const sortedPillars = [...pillars].sort((a, b) => a.order - b.order);
  const primaryPillar = sortedPillars[0]?.title || sDict.statNotAssigned;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Pillars */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/30 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statTotalPillars}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-geist text-zinc-900 dark:text-white">
                {totalPillars}
              </span>
              <span className="text-xs text-zinc-500 font-sans">
                / {filteredCount} {sDict.statFiltered}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <Cpu className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statTargetAbout}</span>
          <span className="font-geist text-xs font-semibold text-[#800020] dark:text-[#ffb2b6]">
            {totalPillars === 4
              ? sDict.statTargetIdeal
              : sDict.statPillarsCount.replace("{count}", totalPillars.toString())}
          </span>
        </div>
      </div>

      {/* 2. Total Specifications */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-emerald-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statTotalSpecs}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-geist text-zinc-900 dark:text-white">
                {totalSpecs}
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {sDict.statInvariantPoints}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statAveragePerPillar}</span>
          <span className="font-geist text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {totalPillars > 0 ? (totalSpecs / totalPillars).toFixed(1) : 0} {sDict.statSpecsUnit}
          </span>
        </div>
      </div>

      {/* 3. Primary Pillar #1 */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-sky-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1 min-w-0 pr-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statPrimaryPillar}
            </span>
            <div className="truncate text-base font-bold font-geist text-zinc-900 dark:text-white leading-tight mt-1" title={primaryPillar}>
              {primaryPillar}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <Award className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statFirstGridPos}</span>
          <span className="font-geist text-xs font-semibold text-sky-600 dark:text-sky-400">
            {sDict.statTopPriority}
          </span>
        </div>
      </div>

      {/* 4. Sync Status to /about */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-amber-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statPublicPage}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-geist text-zinc-900 dark:text-white">
                /about
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-geist px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {sDict.statLiveEnclave}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statArchitectureEthos}</span>
          <Link
            href="/about"
            target="_blank"
            className="inline-flex items-center gap-1 text-[#800020] dark:text-[#ffb2b6] font-semibold hover:underline font-geist text-xs"
          >
            {sDict.statOpenPage} <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

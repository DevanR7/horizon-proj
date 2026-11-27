"use client";

import React from "react";
import { BarChart2, Award, ShieldCheck, Globe, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export interface MetricItem {
  id: number;
  label: string;
  value: number;
  prefix: string | null;
  suffix: string | null;
  decimals: number;
  order: number;
  description?: string | null;
  isFeatured?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface MetricsStatsCardsProps {
  metrics: MetricItem[];
  filteredCount: number;
}

export function MetricsStatsCards({
  metrics,
  filteredCount,
}: MetricsStatsCardsProps) {
  const { t } = useLanguage();
  const sDict = t.admin.metrics;
  const total = metrics.length;

  // Primary metric (lowest order)
  const sorted = [...metrics].sort((a, b) => a.order - b.order);
  const primary = sorted[0];

  // SLA metric (has % suffix or SLA in label)
  const slaMetric = metrics.find(
    (m) =>
      m.suffix === "%" ||
      m.label.toLowerCase().includes("sla") ||
      m.label.toLowerCase().includes("uptime")
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Metrics */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-[#800020]/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statTotalMetrics}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-geist text-zinc-900 dark:text-white">
                {total}
              </span>
              <span className="text-xs text-zinc-500 font-sans">
                {sDict.statTotalFiltered.replace("{count}", String(filteredCount))}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <BarChart2 className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statSlotTarget}</span>
          <span className="font-geist text-xs font-semibold text-[#800020] dark:text-[#ffb2b6]">
            {total >= 4
              ? sDict.statSlotTargetFull
              : sDict.statSlotTargetCount.replace("{count}", String(total))}
          </span>
        </div>
      </div>

      {/* 2. Primary Slot #1 */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-sky-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1 min-w-0 pr-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statSlot1}
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-black font-geist text-zinc-900 dark:text-white">
                {primary ? `${primary.prefix || ""}${primary.value}${primary.suffix || ""}` : "-"}
              </span>
            </div>
            <div className="truncate text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              {primary?.label || sDict.statSlot1Empty}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
            <Award className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statSlot1Position}</span>
          <span className="font-geist text-xs font-semibold text-sky-600 dark:text-sky-400">
            {sDict.statSlot1Headline}
          </span>
        </div>
      </div>

      {/* 3. Reliability & SLA */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-emerald-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1 min-w-0 pr-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statSla}
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-black font-geist text-emerald-600 dark:text-emerald-400">
                {slaMetric
                  ? `${slaMetric.prefix || ""}${slaMetric.value.toFixed(slaMetric.decimals || 1)}${slaMetric.suffix || "%"}`
                  : "99.9%"}
              </span>
            </div>
            <div className="truncate text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              {slaMetric?.label || sDict.statSlaDesc}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">{sDict.statSlaTolerance}</span>
          <span className="font-geist text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {sDict.statSlaHighAvailability}
          </span>
        </div>
      </div>

      {/* 4. Live Display on Homepage */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] p-4.5 shadow-sm hover:border-amber-500/40 transition-all flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {sDict.statLiveStrip}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-geist text-zinc-900 dark:text-white">
                {sDict.statLiveStripDesc}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-geist px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {sDict.statLiveCountersBadge}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Globe className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px]">
          <span className="text-zinc-500 dark:text-zinc-400">Ease-Out Animasi</span>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 text-[#800020] dark:text-[#ffb2b6] font-semibold hover:underline font-sans text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020] rounded-xs"
          >
            {sDict.viewHome} <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Eye, Users, Clock, Activity, TrendingUp } from "lucide-react";
import type { AnalyticsTimeframeData } from "@/lib/analytics-types";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface AdminKpiCardsProps {
  kpis: AnalyticsTimeframeData["kpis"];
  className?: string;
}

export function AdminKpiCards({ kpis, className = "" }: AdminKpiCardsProps) {
  const { t, language } = useLanguage();
  const numLocale = language === "id" ? "id-ID" : "en-US";

  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}
    >
      {/* Total Views */}
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-sm dark:shadow-md transition-all hover:border-[#800020]/50">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.totalViews}</Trans>
          </span>
          <div className="p-2 rounded-lg bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/40">
            <Eye className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5 mt-2">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
            {kpis.totalViews.toLocaleString(numLocale)}
          </span>
          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
            <TrendingUp className="w-3 h-3" />
            +{kpis.viewsTrendPct}%
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-2 flex items-center justify-between font-sans">
          <span><Trans>{t.admin.overview.viewsSubtitle}</Trans></span>
          <span className="font-geist text-zinc-700 dark:text-[#a1a1aa] font-medium"><Trans>{t.admin.overview.allPaths}</Trans></span>
        </p>
      </div>

      {/* Unique Visitors */}
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-sm dark:shadow-md transition-all hover:border-indigo-500/50">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.uniqueVisitors}</Trans>
          </span>
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5 mt-2">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
            {kpis.uniqueVisitors.toLocaleString(numLocale)}
          </span>
          <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded font-sans">
            {kpis.totalViews > 0
              ? Math.round((kpis.uniqueVisitors / kpis.totalViews) * 100)
              : 0}
            % <Trans>{t.admin.overview.ratio}</Trans>
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-2 flex items-center justify-between font-sans">
          <span><Trans>{t.admin.overview.devicesSubtitle}</Trans></span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
            ● {kpis.activeNow} <Trans>{t.admin.overview.onlineNow}</Trans>
          </span>
        </p>
      </div>

      {/* Avg Duration */}
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-sm dark:shadow-md transition-all hover:border-amber-500/50">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.avgDuration}</Trans>
          </span>
          <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5 mt-2">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
            {kpis.avgSessionTime}
          </span>
          <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded font-sans">
            <Trans>{t.admin.overview.optimal}</Trans>
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-2 flex items-center justify-between font-sans">
          <span><Trans>{t.admin.overview.durationSubtitle}</Trans></span>
          <span className="font-geist text-zinc-700 dark:text-[#a1a1aa] font-medium">+15s vs baseline</span>
        </p>
      </div>

      {/* Bounce Rate */}
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-sm dark:shadow-md transition-all hover:border-purple-500/50">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.bounceRate}</Trans>
          </span>
          <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/40">
            <Activity className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5 mt-2">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
            {kpis.bounceRatePct}%
          </span>
          <span className="text-xs text-purple-600 dark:text-purple-400 font-semibold bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded font-sans">
            <Trans>{t.admin.overview.low}</Trans>
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-2 flex items-center justify-between font-sans">
          <span><Trans>{t.admin.overview.bounceSubtitle}</Trans></span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">&lt; 35% target</span>
        </p>
      </div>
    </div>
  );
}

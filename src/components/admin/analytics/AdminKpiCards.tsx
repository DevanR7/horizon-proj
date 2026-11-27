"use client";

import { Eye, Users, Clock, Activity, TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { AnalyticsTimeframeData } from "@/lib/analytics-types";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface AdminKpiCardsProps {
  kpis: AnalyticsTimeframeData["kpis"];
  timeframe?: "24h" | "7d" | "30d" | "all";
  className?: string;
}

export function AdminKpiCards({
  kpis,
  timeframe = "7d",
  className = "",
}: AdminKpiCardsProps) {
  const { t, language } = useLanguage();
  const numLocale = language === "id" ? "id-ID" : "en-US";

  const timeframeLabel =
    timeframe === "24h"
      ? t.admin.overview.last24Hours
      : timeframe === "7d"
      ? t.admin.overview.last7Days
      : timeframe === "30d"
      ? t.admin.overview.last30Days
      : t.admin.overview.allTime;

  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}
    >
      {/* Total Views */}
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-xs transition-all hover:border-[#800020]/60 dark:hover:border-[#ffb2b6]/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.totalViews}</Trans>
          </span>
          <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-[#800020] dark:text-[#ffb2b6] border border-zinc-200 dark:border-[#27272a]">
            <Eye className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5 mt-2">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
            {kpis.totalViews.toLocaleString(numLocale)}
          </span>
          {kpis.viewsTrendPct > 0 ? (
            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded font-geist">
              <TrendingUp className="w-3 h-3" />
              +{kpis.viewsTrendPct}%
            </span>
          ) : kpis.viewsTrendPct < 0 ? (
            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded font-geist">
              <TrendingDown className="w-3 h-3" />
              {kpis.viewsTrendPct}%
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-geist">
              <Minus className="w-3 h-3" />
              0%
            </span>
          )}
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-2 flex items-center justify-between font-sans">
          <span>
            <Trans>{t.admin.overview.viewsSubtitle}</Trans>
            {" • "}
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">{timeframeLabel}</span>
          </span>
          <span className="font-geist text-zinc-500 dark:text-[#71717a] font-medium"><Trans>{t.admin.overview.allPaths}</Trans></span>
        </p>
      </div>

      {/* Unique Visitors */}
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-xs transition-all hover:border-[#800020]/60 dark:hover:border-[#ffb2b6]/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.uniqueVisitors}</Trans>
          </span>
          <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-[#27272a]">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5 mt-2">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
            {kpis.uniqueVisitors.toLocaleString(numLocale)}
          </span>
          <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium bg-zinc-100 dark:bg-[#1f1f22] px-2 py-0.5 rounded font-sans border border-zinc-200/60 dark:border-[#27272a]">
            {kpis.totalViews > 0
              ? Math.round((kpis.uniqueVisitors / kpis.totalViews) * 100)
              : 0}
            % <Trans>{t.admin.overview.ratio}</Trans>
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-2 flex items-center justify-between font-sans">
          <span>
            <Trans>{t.admin.overview.devicesSubtitle}</Trans>
            {" • "}
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">{timeframeLabel}</span>
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-geist">
            ● {kpis.activeNow} <Trans>{t.admin.overview.onlineNow}</Trans>
          </span>
        </p>
      </div>

      {/* Avg Duration */}
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-xs transition-all hover:border-[#800020]/60 dark:hover:border-[#ffb2b6]/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.avgDuration}</Trans>
          </span>
          <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-[#27272a]">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5 mt-2">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
            {kpis.avgSessionTime}
          </span>
          <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium bg-zinc-100 dark:bg-[#1f1f22] px-2 py-0.5 rounded font-sans border border-zinc-200/60 dark:border-[#27272a]">
            <Trans>{t.admin.overview.optimal}</Trans>
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-2 flex items-center justify-between font-sans">
          <span>
            <Trans>{t.admin.overview.durationSubtitle}</Trans>
            {" • "}
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">{timeframeLabel}</span>
          </span>
          <span className="font-geist text-zinc-500 dark:text-[#71717a] font-medium">Sesi Terpantau</span>
        </p>
      </div>

      {/* Bounce Rate */}
      <div className="relative overflow-hidden rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-5 shadow-xs transition-all hover:border-[#800020]/60 dark:hover:border-[#ffb2b6]/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-medium text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.bounceRate}</Trans>
          </span>
          <div className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-[#27272a]">
            <Activity className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5 mt-2">
          <span className="text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
            {kpis.bounceRatePct}%
          </span>
          <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium bg-zinc-100 dark:bg-[#1f1f22] px-2 py-0.5 rounded font-sans border border-zinc-200/60 dark:border-[#27272a]">
            <Trans>{t.admin.overview.low}</Trans>
          </span>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-2 flex items-center justify-between font-sans">
          <span>
            <Trans>{t.admin.overview.bounceSubtitle}</Trans>
            {" • "}
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">{timeframeLabel}</span>
          </span>
          <span className="font-geist text-zinc-500 dark:text-[#71717a] font-medium">Sesi Tunggal</span>
        </p>
      </div>
    </div>
  );
}

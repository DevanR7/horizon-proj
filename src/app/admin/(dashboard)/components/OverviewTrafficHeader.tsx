"use client";

import React from "react";
import { Activity, Calendar } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface OverviewTrafficHeaderProps {
  activeRange?: "24h" | "7d" | "30d" | "all";
}

export function OverviewTrafficHeader({
  activeRange = "7d",
}: OverviewTrafficHeaderProps) {
  const { t } = useLanguage();

  const rangeLabel =
    activeRange === "24h"
      ? t.admin.overview.last24Hours
      : activeRange === "7d"
      ? t.admin.overview.last7Days
      : activeRange === "30d"
      ? t.admin.overview.last30Days
      : t.admin.overview.allTime;

  return (
    <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80 dark:border-[#27272a]">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-[#1f1f22] text-[#800020] dark:text-[#ffb2b6] border border-zinc-200 dark:border-[#27272a]">
          <Activity className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider font-sans">
            <Trans>{t.admin.overview.trafficSectionTitle}</Trans>
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.trafficSectionDesc}</Trans>
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300 font-sans">
          <Calendar className="w-3 h-3 text-zinc-500" />
          <span>{rangeLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/40 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 font-geist">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <Trans>{t.admin.overview.liveTelemetryActive}</Trans>
        </span>
      </div>
    </div>
  );
}

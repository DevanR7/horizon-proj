"use client";

import React from "react";
import { Activity } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

export function OverviewTrafficHeader() {
  const { t } = useLanguage();

  return (
    <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80 dark:border-[#27272a]">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/40">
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
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 font-geist">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <Trans>{t.admin.overview.liveTelemetryActive}</Trans>
        </span>
      </div>
    </div>
  );
}

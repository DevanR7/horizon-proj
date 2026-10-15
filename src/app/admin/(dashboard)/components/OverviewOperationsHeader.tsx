"use client";

import React from "react";
import { Zap } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

export function OverviewOperationsHeader() {
  const { t } = useLanguage();

  return (
    <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80 dark:border-[#27272a]">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40">
          <Zap className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider font-sans">
            <Trans>{t.admin.overview.operationsTitle}</Trans>
          </h2>
          <p className="text-[11px] text-zinc-500 dark:text-[#71717a]">
            <Trans>{t.admin.overview.operationsDesc}</Trans>
          </p>
        </div>
      </div>
    </div>
  );
}

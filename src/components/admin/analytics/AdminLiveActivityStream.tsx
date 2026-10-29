"use client";

import { Radio } from "lucide-react";
import type { AnalyticsTimeframeData } from "@/lib/analytics-types";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface AdminLiveActivityStreamProps {
  recentActivity: AnalyticsTimeframeData["recentActivity"];
  className?: string;
}

export function AdminLiveActivityStream({
  recentActivity,
  className = "",
}: AdminLiveActivityStreamProps) {
  const { t } = useLanguage();

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md ${className}`}
    >
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]">
        <div>
          <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <Trans>{t.admin.overview.activityStreamTitle}</Trans>
          </h3>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5 font-sans">
            <Trans>{t.admin.overview.activityStreamDesc}</Trans>
          </p>
        </div>
        <span className="text-xs font-geist text-zinc-500 dark:text-[#71717a]">
          {recentActivity.length} <Trans>{t.admin.overview.lastEntries}</Trans>
        </span>
      </div>

      <div className="overflow-x-auto mt-4">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-[#27272a] text-[11px] text-zinc-400 dark:text-[#71717a] uppercase font-semibold font-geist">
              <th className="pb-3 font-semibold">
                <Trans>{t.admin.overview.colTime}</Trans>
              </th>
              <th className="pb-3 font-semibold">
                <Trans>{t.admin.overview.colCountry}</Trans>
              </th>
              <th className="pb-3 font-semibold">
                <Trans>{t.admin.overview.colPath}</Trans>
              </th>
              <th className="pb-3 font-semibold">
                <Trans>{t.admin.overview.colDevice}</Trans>
              </th>
              <th className="pb-3 font-semibold">
                <Trans>{t.admin.overview.colBrowser}</Trans>
              </th>
              <th className="pb-3 font-semibold">
                <Trans>{t.admin.overview.colSource}</Trans>
              </th>
              <th className="pb-3 font-semibold text-right">
                <Trans>{t.admin.overview.colClient}</Trans>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60">
            {recentActivity.map((act, index) => (
              <tr
                key={act.id}
                className="hover:bg-zinc-50 dark:hover:bg-[#1c1c20]/60 transition-colors"
              >
                <td className="py-2.5 pr-3 font-sans text-zinc-500 dark:text-[#71717a] whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5">
                    {index === 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    )}
                    {act.timeAgo}
                  </span>
                </td>
                <td className="py-2.5 pr-3 whitespace-nowrap font-sans">
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-white">
                    <span>{act.flag}</span>
                    <span>{act.countryName}</span>
                    {act.city && (
                      <span className="text-[10px] text-zinc-400 font-sans">
                        ({act.city})
                      </span>
                    )}
                  </span>
                </td>
                <td className="py-2.5 pr-3 font-geist font-medium text-[#800020] dark:text-[#ffb2b6] whitespace-nowrap">
                  {act.path}
                </td>
                <td className="py-2.5 pr-3 text-zinc-600 dark:text-[#a1a1aa] whitespace-nowrap font-sans">
                  {act.device} // {act.os}
                </td>
                <td className="py-2.5 pr-3 text-zinc-600 dark:text-[#a1a1aa] whitespace-nowrap font-sans">
                  {act.browser}
                </td>
                <td className="py-2.5 pr-3 text-zinc-500 dark:text-[#71717a] whitespace-nowrap font-sans">
                  {act.referrer}
                </td>
                <td className="py-2.5 text-right font-geist text-[10px] text-zinc-400 dark:text-[#52525b] whitespace-nowrap">
                  {act.ipHash}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

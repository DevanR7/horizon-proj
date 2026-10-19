"use client";

import Link from "next/link";
import { Layers, Compass, ExternalLink } from "lucide-react";
import type { AnalyticsTimeframeData } from "@/lib/analytics-types";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface AdminTopPagesProps {
  topPages: AnalyticsTimeframeData["topPages"];
  topReferrers: AnalyticsTimeframeData["topReferrers"];
  className?: string;
}

export function AdminTopPages({
  topPages,
  topReferrers,
  className = "",
}: AdminTopPagesProps) {
  const { t } = useLanguage();

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-start ${className}`}>
      {/* Top Pages Visited */}
      <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2 font-geist">
              <Layers className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              <Trans>{t.admin.overview.topPagesTitle}</Trans>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5 font-sans">
              <Trans>{t.admin.overview.topPagesDesc}</Trans>
            </p>
          </div>
        </div>

        <div className="overflow-x-auto mt-3">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-[#27272a] text-[11px] text-zinc-400 dark:text-[#71717a] uppercase font-semibold font-sans">
                <th className="pb-2.5 font-semibold">
                  <Trans>{t.admin.overview.colRoute}</Trans>
                </th>
                <th className="pb-2.5 font-semibold">
                  <Trans>{t.admin.overview.colName}</Trans>
                </th>
                <th className="pb-2.5 font-semibold text-right">
                  <Trans>{t.admin.overview.colViews}</Trans>
                </th>
                <th className="pb-2.5 font-semibold text-right">
                  <Trans>{t.admin.overview.colShare}</Trans>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60">
              {topPages.map((page) => (
                <tr
                  key={page.path}
                  className="hover:bg-zinc-50 dark:hover:bg-[#1c1c20]/60 transition-colors"
                >
                  <td className="py-2.5 pr-3 font-geist font-medium text-[#800020] dark:text-[#ffb2b6]">
                    <Link
                      href={page.path}
                      target="_blank"
                      className="hover:underline inline-flex items-center gap-1"
                    >
                      {page.path}
                      <ExternalLink className="w-2.5 h-2.5 text-zinc-400" />
                    </Link>
                  </td>
                  <td className="py-2.5 pr-3 text-zinc-700 dark:text-[#a1a1aa] font-sans">
                    {page.label}
                  </td>
                  <td className="py-2.5 pr-3 font-geist font-bold text-zinc-900 dark:text-white text-right">
                    {page.count}
                  </td>
                  <td className="py-2.5 text-right font-geist text-zinc-500 dark:text-[#71717a]">
                    {page.percentage}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Referrers / Traffic Sources */}
      <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2 font-geist">
              <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <Trans>{t.admin.overview.referrersTitle}</Trans>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5 font-sans">
              <Trans>{t.admin.overview.referrersDesc}</Trans>
            </p>
          </div>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-[#27272a]/60 mt-2">
          {topReferrers.map((ref) => (
            <div key={ref.name} className="py-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-semibold text-zinc-900 dark:text-white font-sans">
                  {ref.name}
                </span>
              </div>
              <div className="flex items-center gap-3 font-geist">
                <span className="text-zinc-600 dark:text-[#a1a1aa]">
                  {ref.count} hits
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 min-w-[36px] text-right">
                  {ref.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

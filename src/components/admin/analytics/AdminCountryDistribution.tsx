"use client";

import { Globe, ShieldCheck } from "lucide-react";
import type { AnalyticsTimeframeData } from "@/lib/analytics-types";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface AdminCountryDistributionProps {
  countries: AnalyticsTimeframeData["topCountries"];
  className?: string;
}

export function AdminCountryDistribution({
  countries,
  className = "",
}: AdminCountryDistributionProps) {
  const { t, language } = useLanguage();
  const numLocale = language === "id" ? "id-ID" : "en-US";

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md ${className}`}
    >
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]">
        <div>
          <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <Trans>{t.admin.overview.geoTitle}</Trans>
          </h3>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5 font-sans">
            <Trans>{t.admin.overview.geoDesc}</Trans>
          </p>
        </div>
        <span className="text-xs font-geist font-medium px-2 py-0.5 rounded bg-zinc-100 dark:bg-[#1e1e22] text-zinc-600 dark:text-[#a1a1aa] border border-zinc-200 dark:border-[#27272a]">
          {countries.length} <Trans>{t.admin.overview.countriesCount}</Trans>
        </span>
      </div>

      <div className="divide-y divide-zinc-100 dark:divide-[#27272a]/60 mt-2">
        {countries.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-500">
            <Trans>{t.admin.overview.noGeoData}</Trans>
          </div>
        ) : (
          countries.map((c) => (
            <div key={c.code} className="py-3 flex flex-col gap-1.5 group">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg leading-none">{c.flag}</span>
                  <span className="font-semibold text-zinc-900 dark:text-white group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors font-sans">
                    {c.name}
                  </span>
                  <span className="font-geist font-semibold text-[10px] text-zinc-400 dark:text-[#71717a] uppercase">
                    [{c.code}]
                  </span>
                </div>

                <div className="flex items-center gap-3 font-geist">
                  <span className="text-zinc-900 dark:text-white font-bold">
                    {c.count.toLocaleString(numLocale)}{" "}
                    <span className="text-[10px] font-normal text-zinc-500 font-sans">
                      <Trans>{t.admin.overview.visits}</Trans>
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] min-w-[42px] text-right">
                    {c.percentage}%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-zinc-100 dark:bg-[#1e1e22] rounded-full h-1.5 overflow-hidden">
                <div
                  style={{ width: `${Math.max(c.percentage, 4)}%` }}
                  className="bg-gradient-to-r from-[#800020] to-[#b81d3d] dark:from-[#ffb2b6] dark:to-[#800020] h-full rounded-full transition-all duration-500"
                />
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[11px] text-zinc-500 dark:text-[#71717a] font-sans">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <Trans>{t.admin.overview.gdprBadge}</Trans>
        </span>
      </div>
    </div>
  );
}

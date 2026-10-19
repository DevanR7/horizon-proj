"use client";

import { Monitor, Smartphone, Tablet } from "lucide-react";
import type { AnalyticsTimeframeData } from "@/lib/analytics-types";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface AdminDeviceBreakdownProps {
  devices: AnalyticsTimeframeData["devices"];
  browsers: AnalyticsTimeframeData["browsers"];
  operatingSystems: AnalyticsTimeframeData["operatingSystems"];
  className?: string;
}

export function AdminDeviceBreakdown({
  devices,
  browsers,
  operatingSystems,
  className = "",
}: AdminDeviceBreakdownProps) {
  const { t } = useLanguage();

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md ${className}`}
    >
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]">
        <div>
          <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Monitor className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <Trans>{t.admin.overview.deviceTitle}</Trans>
          </h3>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5 font-sans">
            <Trans>{t.admin.overview.deviceDesc}</Trans>
          </p>
        </div>
      </div>

      {/* Segmented Device Bar */}
      <div className="mt-4">
        <div className="w-full h-3 rounded-full overflow-hidden flex bg-zinc-100 dark:bg-[#1e1e22]">
          {devices.map((d) => (
            <div
              key={d.name}
              style={{ width: `${d.percentage}%` }}
              className={`h-full transition-all ${
                d.name === "Desktop"
                  ? "bg-[#800020] dark:bg-[#ffb2b6]"
                  : d.name === "Mobile"
                  ? "bg-indigo-500 dark:bg-indigo-400"
                  : "bg-amber-500 dark:bg-amber-400"
              }`}
              title={`${d.name}: ${d.percentage}%`}
            />
          ))}
        </div>

        {/* Device Cards */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          {devices.map((d) => {
            const Icon =
              d.name === "Desktop"
                ? Monitor
                : d.name === "Mobile"
                ? Smartphone
                : Tablet;
            return (
              <div
                key={d.name}
                className="p-3 rounded-xl bg-zinc-50 dark:bg-[#1c1c20] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1"
              >
                <div className="flex items-center gap-1.5 text-zinc-500 dark:text-[#a1a1aa]">
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-xs font-sans font-medium">{d.name}</span>
                </div>
                <div className="flex items-baseline gap-1.5 mt-1 font-geist">
                  <span className="text-lg font-bold text-zinc-900 dark:text-white font-geist">
                    {d.percentage}%
                  </span>
                  <span className="text-[10px] text-zinc-400 font-sans">
                    ({d.count})
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Browser & OS Dual Table */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-5 border-t border-zinc-100 dark:border-[#27272a]">
        {/* Browsers */}
        <div>
          <span className="text-xs font-sans font-semibold text-zinc-500 dark:text-[#71717a] uppercase tracking-wider block mb-2">
            <Trans>{t.admin.overview.topBrowsers}</Trans>
          </span>
          <div className="flex flex-col gap-2">
            {browsers.map((b) => (
              <div
                key={b.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-zinc-700 dark:text-[#e4e1e5] font-sans">
                  {b.name}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-zinc-100 dark:bg-[#1e1e22] h-1.5 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${b.percentage}%` }}
                      className="bg-indigo-500 h-full rounded-full"
                    />
                  </div>
                  <span className="font-geist font-semibold text-zinc-900 dark:text-white min-w-[32px] text-right">
                    {b.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operating Systems */}
        <div>
          <span className="text-xs font-sans font-semibold text-zinc-500 dark:text-[#71717a] uppercase tracking-wider block mb-2">
            <Trans>{t.admin.overview.operatingSystems}</Trans>
          </span>
          <div className="flex flex-col gap-2">
            {operatingSystems.map((o) => (
              <div
                key={o.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-zinc-700 dark:text-[#e4e1e5] font-sans">
                  {o.name}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-zinc-100 dark:bg-[#1e1e22] h-1.5 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${o.percentage}%` }}
                      className="bg-[#800020] dark:bg-[#ffb2b6] h-full rounded-full"
                    />
                  </div>
                  <span className="font-geist font-semibold text-zinc-900 dark:text-white min-w-[32px] text-right">
                    {o.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

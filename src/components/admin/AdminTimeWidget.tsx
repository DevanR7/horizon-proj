"use client";

import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Tooltip } from "@/components/ui/Tooltip";
import { cn } from "@/lib/utils";

interface AdminTimeWidgetProps {
  className?: string;
  showSecondsDefault?: boolean;
}

export function AdminTimeWidget({
  className = "",
  showSecondsDefault = true,
}: AdminTimeWidgetProps) {
  const { language } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState<Date>(new Date());
  const [is24Hour, setIs24Hour] = useState(true);

  useEffect(() => {
    setMounted(true);
    // Sync initial time immediately on mount
    setTime(new Date());

    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!mounted) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-100/80 dark:bg-[#16161a] border border-zinc-200/80 dark:border-white/[0.08] text-xs text-zinc-400 dark:text-zinc-600 select-none shadow-2xs",
          className
        )}
      >
        <Clock className="w-3.5 h-3.5 animate-pulse text-[#800020]/60 dark:text-[#ffb2b6]/60" />
        <span className="w-14 h-3 rounded bg-zinc-200/80 dark:bg-zinc-800/80 animate-pulse" />
      </div>
    );
  }

  // Format Date (Day of week, Date, Month, Year)
  const dateLocale = language === "id" ? "id-ID" : "en-US";
  const formattedDate = new Intl.DateTimeFormat(dateLocale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(time);

  // Timezone Abbreviation or Name
  let tz = "";
  try {
    const tzPart = new Intl.DateTimeFormat(dateLocale, {
      timeZoneName: "short",
    })
      .formatToParts(time)
      .find((p) => p.type === "timeZoneName");
    tz = tzPart?.value || "";
  } catch {
    tz = "";
  }

  // Format Time
  let timeString = "";
  if (is24Hour) {
    const hh = String(time.getHours()).padStart(2, "0");
    const mm = String(time.getMinutes()).padStart(2, "0");
    const ss = String(time.getSeconds()).padStart(2, "0");
    timeString = showSecondsDefault ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
  } else {
    let hh = time.getHours();
    const ampm = hh >= 12 ? "PM" : "AM";
    hh = hh % 12 || 12;
    const hhStr = String(hh).padStart(2, "0");
    const mm = String(time.getMinutes()).padStart(2, "0");
    const ss = String(time.getSeconds()).padStart(2, "0");
    timeString = showSecondsDefault
      ? `${hhStr}:${mm}:${ss} ${ampm}`
      : `${hhStr}:${mm} ${ampm}`;
  }

  const tooltipTitle =
    language === "id"
      ? `Waktu Sistem: ${formattedDate} ${timeString} ${tz}\nKlik untuk mengubah format 12 jam / 24 jam`
      : `System Time: ${formattedDate} ${timeString} ${tz}\nClick to toggle 12h / 24h format`;

  return (
    <Tooltip content={tooltipTitle} side="bottom">
      <button
        type="button"
        onClick={() => setIs24Hour((prev) => !prev)}
        aria-label={tooltipTitle}
        className={cn(
          "group relative inline-flex items-center gap-2 px-2.5 py-1.5 sm:px-3 rounded-xl",
          "bg-zinc-100/90 dark:bg-[#16161a] hover:bg-zinc-200/70 dark:hover:bg-[#1f1f22]",
          "border border-zinc-200/80 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-[#3f3f46]",
          "text-zinc-700 dark:text-[#e4e1e5] shadow-2xs backdrop-blur-md",
          "transition-all duration-200 cursor-pointer select-none font-geist",
          className
        )}
      >
        {/* Icon with quiet status dot */}
        <div className="relative flex items-center justify-center shrink-0">
          <Clock className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6] group-hover:scale-110 transition-transform" />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-white dark:ring-[#16161a]" />
        </div>

        {/* Date (hidden on mobile, shown on sm+) */}
        <span className="hidden sm:inline-block text-[11px] font-medium text-zinc-500 dark:text-[#a1a1aa] whitespace-nowrap">
          {formattedDate}
        </span>

        {/* Subtle Divider */}
        <span className="hidden sm:inline-block w-px h-3 bg-zinc-200/90 dark:bg-[#27272a] shrink-0" />

        {/* Digital Clock with Tabular Digits */}
        <span className="tabular-nums font-mono text-xs font-semibold text-zinc-900 dark:text-white tracking-tight">
          {timeString}
        </span>

        {/* Timezone Badge (e.g. WIB / WITA / WIT / GMT+7) */}
        {tz && (
          <span className="hidden md:inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-zinc-200/70 dark:bg-[#27272a]/70 text-zinc-600 dark:text-[#ffb2b6]/90">
            {tz}
          </span>
        )}
      </button>
    </Tooltip>
  );
}


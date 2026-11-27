"use client";

import React from "react";
import { Compass, CheckCircle2, EyeOff, Link2 } from "lucide-react";
import { ExploreCardItem } from "../types";

interface ExploreStatsCardsProps {
  cards: ExploreCardItem[];
}

export function ExploreStatsCards({ cards }: ExploreStatsCardsProps) {
  const totalCount = cards.length;
  const activeCount = cards.filter((c) => c.isActive).length;
  const draftCount = totalCount - activeCount;
  const uniqueRoutesCount = new Set(cards.map((c) => c.href).filter(Boolean)).size;

  const stats = [
    {
      label: "Total Kartu Eksplorasi",
      value: totalCount,
      subtext: "Slot bento modular",
      icon: Compass,
      color: "text-sky-600 dark:text-sky-400",
      bg: "bg-sky-50 dark:bg-[#082236] border-sky-200 dark:border-[#103d5e]",
    },
    {
      label: "Live di Beranda",
      value: activeCount,
      subtext: "Tampil di grid 3D homepage",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-[#072418] border-emerald-200 dark:border-[#0e4830]",
    },
    {
      label: "Draft & Disembunyikan",
      value: draftCount,
      subtext: "Hanya tersimpan di admin",
      icon: EyeOff,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-[#2e1f08] border-amber-200 dark:border-[#523812]",
    },
    {
      label: "Rute Terhubung",
      value: uniqueRoutesCount,
      subtext: "Navigasi mandiri portofolio",
      icon: Link2,
      color: "text-[#800020] dark:text-[#ffb2b6]",
      bg: "bg-rose-50/70 dark:bg-[#6b081e]/20 border-rose-200/80 dark:border-[#800020]/40",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((s, idx) => {
        const Icon = s.icon;
        return (
          <div
            key={idx}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col justify-between transition-all hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] sm:text-xs font-semibold text-zinc-500 dark:text-zinc-400 tracking-wide uppercase">
                {s.label}
              </span>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center border ${s.bg} shrink-0`}
              >
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
            </div>

            <div>
              <div className="text-2xl font-bold font-geist text-zinc-900 dark:text-white">
                {s.value}
              </div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5 truncate">
                {s.subtext}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

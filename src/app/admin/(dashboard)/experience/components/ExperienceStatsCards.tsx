"use client";

import React from "react";
import {
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Layers,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ExperienceItem {
  id: number;
  type: "WORK" | "EDUCATION" | "ORGANIZATION";
  position: string;
  institution: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  description: string | null;
}

interface ExperienceStatsCardsProps {
  experiences: ExperienceItem[];
  activeFilter: string;
  onFilterChange: (type: "ALL" | "WORK" | "EDUCATION" | "ORGANIZATION") => void;
}

export function ExperienceStatsCards({
  experiences,
  activeFilter,
  onFilterChange,
}: ExperienceStatsCardsProps) {
  const { t } = useLanguage();
  const total = experiences.length;
  const workCount = experiences.filter((e) => e.type === "WORK").length;
  const eduCount = experiences.filter((e) => e.type === "EDUCATION").length;
  const orgCount = experiences.filter((e) => e.type === "ORGANIZATION").length;
  const activeCount = experiences.filter((e) => e.isCurrent).length;

  const stats = [
    {
      id: "ALL",
      label: t.admin.experience.totalHistory,
      value: total,
      subtext: t.admin.experience.activePositionsSub.replace("{count}", String(activeCount)),
      badge: t.admin.experience.totalHistoryBadge,
      badgeColor: "bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] border-[#800020]/20",
      icon: Layers,
      iconColor: "text-[#800020] dark:text-[#ffb2b6]",
      glowColor: "from-[#800020]/10 to-transparent",
      active: activeFilter === "ALL",
    },
    {
      id: "WORK",
      label: t.admin.experience.workCategory,
      value: workCount,
      subtext: t.admin.experience.workSub,
      badge: t.admin.experience.workBadge,
      badgeColor: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
      icon: BriefcaseBusiness,
      iconColor: "text-rose-500 dark:text-rose-400",
      glowColor: "from-rose-500/10 to-transparent",
      active: activeFilter === "WORK",
    },
    {
      id: "EDUCATION",
      label: t.admin.experience.eduCategory,
      value: eduCount,
      subtext: t.admin.experience.eduSub,
      badge: t.admin.experience.eduBadge,
      badgeColor: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
      icon: GraduationCap,
      iconColor: "text-sky-500 dark:text-sky-400",
      glowColor: "from-sky-500/10 to-transparent",
      active: activeFilter === "EDUCATION",
    },
    {
      id: "ORGANIZATION",
      label: t.admin.experience.orgCategory,
      value: orgCount,
      subtext: t.admin.experience.orgSub,
      badge: t.admin.experience.orgBadge,
      badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      icon: Users,
      iconColor: "text-amber-500 dark:text-amber-400",
      glowColor: "from-amber-500/10 to-transparent",
      active: activeFilter === "ORGANIZATION",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 font-sans">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onFilterChange(item.id as any)}
            className={`group text-left p-4 rounded-2xl bg-white dark:bg-[#18181b] border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#121214] ${
              item.active
                ? "border-[#800020]/50 shadow-xs ring-1 ring-[#800020]/30 dark:ring-[#ffb2b6]/20"
                : "border-zinc-200/90 dark:border-[#27272a] hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider truncate">
                {item.label}
              </span>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center bg-zinc-100 dark:bg-[#202024] shrink-0 ${item.iconColor}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-bold font-geist tracking-tight text-zinc-900 dark:text-white">
                {item.value}
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500 font-sans">
                / {total}
              </span>
            </div>

            <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
              {item.subtext}
            </p>
          </button>
        );
      })}
    </div>
  );
}

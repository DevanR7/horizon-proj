"use client";

import React from "react";
import {
  Layers3,
  Code2,
  Server,
  Database,
  Cloud,
  ImageIcon,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface SkillItem {
  id: number;
  name: string;
  category: string | null;
  iconName: string | null;
  imageUrl?: string | null;
  order: number;
}

interface SkillsStatsCardsProps {
  skills: SkillItem[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
}

export function SkillsStatsCards({
  skills,
  selectedCategory,
  onSelectCategory,
}: SkillsStatsCardsProps) {
  const { t } = useLanguage();
  const sDict = t.admin.skills;
  const total = skills.length;

  const frontendCount = skills.filter((s) =>
    s.category?.toLowerCase().includes("front")
  ).length;

  const backendCount = skills.filter((s) =>
    s.category?.toLowerCase().includes("back") ||
    s.category?.toLowerCase().includes("full")
  ).length;

  const dbDevopsCount = skills.filter((s) =>
    s.category?.toLowerCase().includes("data") ||
    s.category?.toLowerCase().includes("dev") ||
    s.category?.toLowerCase().includes("cloud") ||
    s.category?.toLowerCase().includes("arch")
  ).length;

  const customLogoCount = skills.filter((s) => Boolean(s.imageUrl)).length;

  const stats = [
    {
      id: "ALL",
      label: sDict.statTotalSkills,
      value: total,
      subtext: sDict.statTotalSkillsSub.replace("{count}", String(customLogoCount)),
      badge: sDict.badgeTicker,
      badgeColor: "bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border-rose-200/80 dark:border-[#800020]/40",
      icon: Layers3,
      iconColor: "text-[#800020] dark:text-[#ffb2b6]",
      glowColor: "from-[#800020]/10 to-transparent",
      active: selectedCategory === "ALL",
    },
    {
      id: "Frontend",
      label: sDict.statFrontend,
      value: frontendCount,
      subtext: sDict.statFrontendSub,
      badge: sDict.badgeClient,
      badgeColor: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
      icon: Code2,
      iconColor: "text-sky-500 dark:text-sky-400",
      glowColor: "from-sky-500/10 to-transparent",
      active: selectedCategory.toLowerCase() === "frontend",
    },
    {
      id: "Backend",
      label: sDict.statBackend,
      value: backendCount,
      subtext: sDict.statBackendSub,
      badge: sDict.badgeServer,
      badgeColor: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
      icon: Server,
      iconColor: "text-rose-500 dark:text-rose-400",
      glowColor: "from-rose-500/10 to-transparent",
      active: selectedCategory.toLowerCase() === "backend",
    },
    {
      id: "Database",
      label: sDict.statDbDevops,
      value: dbDevopsCount,
      subtext: sDict.statDbDevopsSub,
      badge: sDict.badgeInfra,
      badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      icon: Database,
      iconColor: "text-amber-500 dark:text-amber-400",
      glowColor: "from-amber-500/10 to-transparent",
      active:
        selectedCategory.toLowerCase() === "database" ||
        selectedCategory.toLowerCase() === "devops",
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
            onClick={() => onSelectCategory(item.id)}
            className={`group text-left p-4 rounded-2xl bg-white dark:bg-[#18181b] border transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-none ${
              item.active
                ? "border-[#800020]/50 shadow-xs ring-1 ring-[#800020]/20"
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

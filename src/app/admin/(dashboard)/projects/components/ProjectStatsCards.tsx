"use client";

import React from "react";
import { FolderKanban, Star, Globe, GitBranch, Layers } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category?: string | null;
  metricHighlight?: string | null;
  shortDesc: string;
  fullDesc: string | null;
  demoUrl: string | null;
  repoUrl: string | null;
  techStack: string;
  isFeatured: boolean;
  images: { imageUrl: string }[];
  createdAt: Date;
}

interface ProjectStatsCardsProps {
  projects: ProjectItem[];
  filteredCount: number;
  onFilterFeatured?: () => void;
  onFilterDemo?: () => void;
  onFilterRepo?: () => void;
  onFilterAll?: () => void;
  activeFilter?: string;
}

export function ProjectStatsCards({
  projects,
  filteredCount,
  onFilterFeatured,
  onFilterDemo,
  onFilterRepo,
  onFilterAll,
  activeFilter,
}: ProjectStatsCardsProps) {
  const { t } = useLanguage();
  const total = projects.length;
  const featured = projects.filter((p) => p.isFeatured).length;
  const withDemo = projects.filter((p) => Boolean(p.demoUrl)).length;
  const withRepo = projects.filter((p) => Boolean(p.repoUrl)).length;

  // Extract unique tech tags
  const allTechs = new Set<string>();
  projects.forEach((p) => {
    p.techStack.split(",").forEach((t) => {
      const clean = t.trim();
      if (clean) allTechs.add(clean.toLowerCase());
    });
  });

  const stats = [
    {
      id: "ALL",
      label: t.admin.projects.totalProjects,
      value: total,
      subtext: `${allTechs.size} ${t.admin.projects.uniqueTechSub}`,
      icon: FolderKanban,
      iconColor: "text-zinc-700 dark:text-zinc-300",
      onClick: onFilterAll,
      active: activeFilter === "ALL" || !activeFilter,
    },
    {
      id: "FEATURED",
      label: t.admin.projects.featuredProjects,
      value: featured,
      subtext: `${total > 0 ? Math.round((featured / total) * 100) : 0}% ${t.admin.projects.featuredHeroSub}`,
      icon: Star,
      iconColor: "text-amber-500 dark:text-amber-400 fill-amber-500/20",
      onClick: onFilterFeatured,
      active: activeFilter === "FEATURED",
    },
    {
      id: "DEMO",
      label: t.admin.projects.liveProduction,
      value: withDemo,
      subtext: t.admin.projects.withDemoSub,
      icon: Globe,
      iconColor: "text-zinc-700 dark:text-zinc-300",
      onClick: onFilterDemo,
      active: activeFilter === "DEMO",
    },
    {
      id: "REPO",
      label: t.admin.projects.codeRepositories,
      value: withRepo,
      subtext: t.admin.projects.withRepoSub,
      icon: GitBranch,
      iconColor: "text-zinc-700 dark:text-zinc-300",
      onClick: onFilterRepo,
      active: activeFilter === "REPO",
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
            onClick={item.onClick}
            className={`group text-left p-4 rounded-2xl bg-white dark:bg-[#18181b] border transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden ${
              item.active
                ? "border-[#800020] dark:border-[#ffb2b6] shadow-xs ring-1 ring-[#800020]/30 dark:ring-[#ffb2b6]/30 bg-rose-50/30 dark:bg-[#6b081e]/15"
                : "border-zinc-200/90 dark:border-[#27272a] hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider truncate">
                {item.label}
              </span>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center bg-zinc-100 dark:bg-[#202024] border border-zinc-200/60 dark:border-white/5 shrink-0 group-hover:scale-105 transition-transform ${item.iconColor}`}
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

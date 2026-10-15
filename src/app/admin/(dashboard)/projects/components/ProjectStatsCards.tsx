"use client";

import React from "react";
import { FolderKanban, Star, Globe, GitBranch, Layers, Sparkles } from "lucide-react";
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
      badge: t.admin.projects.catalogBadge,
      badgeColor: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
      icon: FolderKanban,
      iconColor: "text-purple-600 dark:text-purple-400",
      glowColor: "from-purple-500/10 to-transparent",
      onClick: onFilterAll,
      active: activeFilter === "ALL" || !activeFilter,
    },
    {
      id: "FEATURED",
      label: t.admin.projects.featuredProjects,
      value: featured,
      subtext: `${total > 0 ? Math.round((featured / total) * 100) : 0}% ${t.admin.projects.featuredHeroSub}`,
      badge: t.admin.projects.showcaseBadge,
      badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      icon: Star,
      iconColor: "text-amber-500 dark:text-amber-400 fill-amber-500/30",
      glowColor: "from-amber-500/10 to-transparent",
      onClick: onFilterFeatured,
      active: activeFilter === "FEATURED",
    },
    {
      id: "DEMO",
      label: t.admin.projects.liveProduction,
      value: withDemo,
      subtext: t.admin.projects.withDemoSub,
      badge: t.admin.projects.publicLiveBadge,
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      icon: Globe,
      iconColor: "text-emerald-500 dark:text-emerald-400",
      glowColor: "from-emerald-500/10 to-transparent",
      onClick: onFilterDemo,
      active: activeFilter === "DEMO",
    },
    {
      id: "REPO",
      label: t.admin.projects.codeRepositories,
      value: withRepo,
      subtext: t.admin.projects.withRepoSub,
      badge: t.admin.projects.sourceCodeBadge,
      badgeColor: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
      icon: GitBranch,
      iconColor: "text-sky-500 dark:text-sky-400",
      glowColor: "from-sky-500/10 to-transparent",
      onClick: onFilterRepo,
      active: activeFilter === "REPO",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={`group relative text-left p-4 rounded-2xl bg-white dark:bg-[#18181b] border transition-all duration-200 cursor-pointer overflow-hidden ${
              item.active
                ? "border-purple-500/50 shadow-md shadow-purple-500/5 ring-1 ring-purple-500/20"
                : "border-zinc-200/90 dark:border-[#27272a] hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm"
            }`}
          >
            {/* Ambient subtle glow background */}
            <div
              className={`absolute -right-8 -top-8 w-24 h-24 rounded-full bg-gradient-to-br ${item.glowColor} blur-2xl pointer-events-none opacity-70 group-hover:opacity-100 transition-opacity`}
            />

            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                {item.label}
              </span>
              <span
                className={`text-[10px] font-geist font-semibold px-2 py-0.5 rounded-full border ${item.badgeColor}`}
              >
                {item.badge}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-geist tracking-tight text-zinc-900 dark:text-white">
                  {item.value}
                </span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  / {total}
                </span>
              </div>
              <div
                className={`p-2 rounded-xl bg-zinc-100 dark:bg-[#202024] group-hover:scale-110 transition-transform ${item.iconColor}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
              {item.subtext}
            </p>
          </button>
        );
      })}
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { FolderKanban, ArrowUpRight, ExternalLink, Edit3 } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface ProjectItem {
  id: number;
  title: string;
  shortDesc: string;
  techStack: string;
  isFeatured: boolean;
  demoUrl: string | null;
}

interface OverviewRecentProjectsProps {
  projects: ProjectItem[];
  totalCount: number;
}

export function OverviewRecentProjects({
  projects,
  totalCount,
}: OverviewRecentProjectsProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2 uppercase">
            <FolderKanban className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <Trans>{t.admin.overview.recentProjectsTitle}</Trans>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5">
            <Trans>{t.admin.overview.recentProjectsDesc}</Trans>
          </p>
        </div>
        <Link
          href="/admin/projects"
          className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline flex items-center gap-1"
        >
          <Trans>{t.admin.overview.manageAll}</Trans> ({totalCount})
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="py-12 text-center text-xs text-zinc-500 dark:text-[#71717a]">
          <Trans>{t.admin.overview.noProjects}</Trans>
        </div>
      ) : (
        <>
          {/* Mobile Card List (sm:hidden) for perfect touch layout */}
          <div className="sm:hidden divide-y divide-zinc-100 dark:divide-[#27272a]/60 mt-3">
            {projects.map((p) => (
              <div key={p.id} className="py-3.5 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-semibold text-xs text-zinc-900 dark:text-white">
                      {p.title}
                    </span>
                    {p.isFeatured && (
                      <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-geist bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-bold uppercase">
                        <Trans>{t.admin.overview.featuredBadge}</Trans>
                      </span>
                    )}
                    <p className="text-[11px] text-zinc-500 dark:text-[#71717a] mt-0.5 line-clamp-2">
                      {p.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-zinc-400 font-mono truncate">
                  {p.techStack}
                </div>

                <div className="flex items-center justify-between pt-1">
                  {p.demoUrl ? (
                    <a
                      href={p.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium"
                    >
                      <Trans>{t.admin.overview.demoBtn}</Trans>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-zinc-400 text-[11px]">-</span>
                  )}
                  <Link
                    href="/admin/projects"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-[#27272a] dark:hover:bg-[#3f3f46] text-zinc-800 dark:text-white text-[11px] font-medium border border-zinc-200 dark:border-transparent transition-colors focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
                  >
                    <Edit3 className="w-3 h-3" />
                    <Trans>{t.admin.overview.editBtn}</Trans>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Table (hidden sm:block) */}
          <div className="hidden sm:block overflow-x-auto mt-4 table-scrollbar">
            <table className="w-full text-left text-xs min-w-[560px]">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-[#27272a] text-[11px] text-zinc-400 dark:text-[#71717a] uppercase font-semibold font-geist whitespace-nowrap">
                  <th className="pb-3 font-semibold min-w-[200px]">
                    <Trans>{t.admin.overview.colProjectTitle}</Trans>
                  </th>
                  <th className="pb-3 font-semibold min-w-[140px]">
                    <Trans>{t.admin.overview.colTechStack}</Trans>
                  </th>
                  <th className="pb-3 font-semibold min-w-[80px]">
                    <Trans>{t.admin.overview.colDemo}</Trans>
                  </th>
                  <th className="pb-3 font-semibold text-right w-20 shrink-0">
                    <Trans>{t.admin.overview.colAction}</Trans>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-[#1f1f22]/60 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                        <span>{p.title}</span>
                        {p.isFeatured && (
                          <span className="inline-flex items-center shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded text-[9px] font-geist bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-bold uppercase">
                            <Trans>{t.admin.overview.featuredBadge}</Trans>
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-[#71717a] truncate max-w-xs mt-0.5 font-sans">
                        {p.shortDesc}
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-sans text-[11px] text-zinc-600 dark:text-[#a1a1aa]">
                      {p.techStack}
                    </td>
                    <td className="py-3 pr-4">
                      {p.demoUrl ? (
                        <a
                          href={p.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium"
                        >
                          <Trans>{t.admin.overview.demoBtn}</Trans>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-zinc-400 dark:text-[#71717a] text-[11px]">-</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href="/admin/projects"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-[#27272a] dark:hover:bg-[#3f3f46] text-zinc-800 dark:text-white text-[11px] font-medium border border-zinc-200 dark:border-transparent transition-colors focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
                      >
                        <Edit3 className="w-3 h-3" />
                        <Trans>{t.admin.overview.editBtn}</Trans>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Edit2,
  Trash2,
  Star,
  GitBranch,
  Globe,
  ExternalLink,
  Eye,
  Copy,
  Check,
  TrendingUp,
} from "lucide-react";
import { Badge, Button, Tooltip, toast } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage, Trans } from "@/context/LanguageContext";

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
  videoUrl?: string | null;
  techStack: string;
  isFeatured: boolean;
  images: { imageUrl: string }[];
  createdAt: Date;
}

interface ProjectCardViewProps {
  projects: ProjectItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (project: ProjectItem) => void;
  onPreview: (project: ProjectItem) => void;
  onDuplicate: (project: ProjectItem) => void;
  onToggleFeatured: (project: ProjectItem) => void;
  isPending: boolean;
}

export function ProjectCardView({
  projects,
  selectedIds = [],
  onSelectRow,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  onToggleFeatured,
  isPending,
}: ProjectCardViewProps) {
  const { t } = useLanguage();
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopySlug = (project: ProjectItem) => {
    navigator.clipboard.writeText(project.slug);
    setCopiedId(project.id);
    toast.success(t.admin.projects.slugCopiedToast.replace("{slug}", project.slug));
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {projects.map((project) => {
        const isSelected = selectedIds.includes(project.id);
        const cover = project.images?.[0]?.imageUrl;
        const techs = project.techStack
          ? project.techStack
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [];

        return (
          <div
            key={project.id}
            className={`group relative rounded-2xl bg-white dark:bg-[#18181b] shadow-sm hover:shadow-xl dark:shadow-none dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)] transition-all duration-300 flex flex-col overflow-hidden ${
              isSelected
                ? "ring-2 ring-[#800020] dark:ring-[#c29b72] border-[#800020]/50 dark:border-[#c29b72]/50 shadow-md"
                : "border border-zinc-200/90 dark:border-[#27272a] hover:border-[#800020]/40 dark:hover:border-[#c29b72]/40"
            }`}
          >
            {/* Top Media Cover (16:9) */}
            <div className="relative aspect-video w-full bg-zinc-900 overflow-hidden shrink-0">
              {cover ? (
                <img
                  src={cover}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-900 via-[#181820] to-[#0e0e12] text-zinc-500">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-zinc-400 group-hover:scale-110 transition-transform">
                    <FolderKanban className="w-8 h-8 text-[#800020] dark:text-[#ffb2b6]" />
                  </div>
                  <span className="text-[11px] font-geist font-medium text-zinc-500 uppercase tracking-widest">
                    {t.admin.projects.noCoverText}
                  </span>
                </div>
              )}

              {/* Gradient Scrim for contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 pointer-events-none" />

              {/* Overlaid Selection Checkbox & Category Pill (Top Left) */}
              <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
                {onSelectRow && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center justify-center p-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/20 shadow-sm hover:bg-black/80 transition-colors"
                  >
                    <AdminTableCheckbox
                      checked={isSelected}
                      onChange={(checked) => onSelectRow(project.id, checked)}
                      ariaLabel={`Pilih proyek ${project.title}`}
                      className="border-zinc-400"
                    />
                  </div>
                )}
                <span className="inline-flex items-center shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-[10px] font-geist font-semibold uppercase tracking-wider bg-black/60 backdrop-blur-md text-white border border-white/15 shadow-sm">
                  {project.category || (t.admin.projects.category || "PROYEK")}
                </span>
              </div>

              {/* Metric Highlight (Top Right) */}
              {project.metricHighlight && (
                <div className="absolute top-3 right-3">
                  <span className="inline-flex items-center shrink-0 whitespace-nowrap gap-1 px-2.5 py-1 rounded-lg text-[10px] font-geist font-semibold bg-emerald-500/20 backdrop-blur-md text-emerald-400 border border-emerald-500/30 shadow-sm">
                    <TrendingUp className="w-3 h-3" />
                    {project.metricHighlight}
                  </span>
                </div>
              )}

              {/* Quick 1-Click Interactive Featured Star Button (Floating Bottom Right) */}
              <div className="absolute bottom-3 right-3 z-10">
                <Tooltip
                  content={
                    project.isFeatured
                      ? t.admin.projects.featuredToggleActive
                      : t.admin.projects.featuredToggleInactive
                  }
                  side="top"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFeatured(project);
                    }}
                    disabled={isPending}
                    className={`p-2 rounded-xl backdrop-blur-md border transition-all cursor-pointer shadow-lg ${
                      project.isFeatured
                        ? "bg-amber-500/90 text-black border-amber-300 hover:bg-amber-400 scale-100 ring-2 ring-amber-400/40"
                        : "bg-black/60 text-zinc-300 border-white/20 hover:bg-black/90 hover:text-amber-400"
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        project.isFeatured ? "fill-black" : "hover:fill-amber-400"
                      }`}
                    />
                  </button>
                </Tooltip>
              </div>
            </div>

            {/* Card Content Body */}
            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                {/* Title & Slug */}
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-white line-clamp-1">
                    <Link
                      href={`/admin/projects/${project.id}`}
                      prefetch={true}
                      className="hover:text-[#800020] dark:hover:text-[#ffb2b6] cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
                    >
                      {project.title}
                    </Link>
                  </h3>
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <span className="font-geist font-medium text-[11px] text-[#800020] dark:text-[#ffb2b6]/80 truncate">
                    /{project.slug}
                  </span>
                  <Tooltip content={t.admin.projects.copySlug} side="top">
                    <button
                      type="button"
                      onClick={() => handleCopySlug(project)}
                      className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      {copiedId === project.id ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </Tooltip>
                </div>

                {/* Short Description */}
                <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 mt-2 leading-relaxed">
                  {project.shortDesc}
                </p>
              </div>

              {/* Tech Stack Pills */}
              <div className="pt-1">
                <div className="flex flex-wrap gap-1.5 items-center">
                  {techs.slice(0, 4).map((tech, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-geist font-medium px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-[#202025] text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/5"
                    >
                      {tech}
                    </span>
                  ))}
                  {techs.length > 4 && (
                    <span className="text-[10px] font-geist font-medium text-zinc-400 py-0.5">
                      +{techs.length - 4} {t.admin.projects.moreTech}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Card Footer Bar */}
            <div className="px-4 py-3 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#141417]/70 flex items-center justify-between gap-2">
              {/* External Links */}
              <div className="flex items-center gap-2">
                {project.demoUrl ? (
                  <Tooltip content={t.admin.projects.openLiveTooltip} side="top">
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.admin.projects.liveBadge}</span>
                      <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                    </a>
                  </Tooltip>
                ) : (
                  <span className="text-[11px] text-zinc-400 italic">{t.admin.projects.noLiveLink}</span>
                )}

                {project.repoUrl && (
                  <Tooltip content={t.admin.projects.openRepoTooltip} side="top">
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium text-zinc-600 dark:text-zinc-300 bg-zinc-200/70 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
                    >
                      <GitBranch className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.admin.projects.docCode}</span>
                    </a>
                  </Tooltip>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1">
                <Tooltip content={t.admin.projects.viewDetailTooltip} side="top">
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => onPreview(project)}
                    className="p-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </Button>
                </Tooltip>

                <Tooltip content={t.admin.projects.editTooltip} side="top">
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => onEdit(project)}
                    className="p-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                </Tooltip>

                <AdminActionMenu
                  mode="dots"
                  size="xs"
                  variant="ghost"
                  align="end"
                  ariaLabel={t.admin.projects.colActions || "Aksi Proyek"}
                  items={[
                    {
                      label: t.admin.projects.duplicateTooltip,
                      icon: <Copy className="w-4 h-4" />,
                      onClick: () => onDuplicate(project),
                      disabled: isPending,
                    },
                    {
                      label: t.admin.projects.viewDetailTooltip,
                      icon: <ExternalLink className="w-4 h-4" />,
                      href: `/admin/projects/${project.id}`,
                    },
                    { separator: true },
                    {
                      label: t.admin.projects.deleteTooltip,
                      icon: <Trash2 className="w-4 h-4" />,
                      variant: "danger" as const,
                      onClick: () => onDelete(project),
                      disabled: isPending,
                    },
                  ]}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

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
  GripVertical,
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

interface ProjectTableViewProps {
  projects: ProjectItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (project: ProjectItem) => void;
  onPreview: (project: ProjectItem) => void;
  onDuplicate: (project: ProjectItem) => void;
  onToggleFeatured: (project: ProjectItem) => void;
  onReorder?: (fromId: number, toId: number) => void;
  isPending: boolean;
}

export function ProjectTableView({
  projects,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  onToggleFeatured,
  onReorder,
  isPending,
}: ProjectTableViewProps) {
  const { t } = useLanguage();
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  const isAllSelected =
    projects.length > 0 && projects.every((p) => selectedIds.includes(p.id));
  const isSomeSelected =
    projects.some((p) => selectedIds.includes(p.id)) && !isAllSelected;

  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(id));
  };

  const handleDragOver = (e: React.DragEvent, id: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverId !== id) {
      setDragOverId(id);
    }
  };

  const handleDrop = (e: React.DragEvent, targetId: number) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId || !onReorder) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    onReorder(draggedId, targetId);
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleCopySlug = (project: ProjectItem) => {
    navigator.clipboard.writeText(project.slug);
    setCopiedId(project.id);
    toast.success(t.admin.projects.slugCopiedToast.replace("{slug}", project.slug));
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="overflow-x-auto w-full table-scrollbar">
      <table className="w-full text-left text-xs min-w-[840px]">
        <thead>
          <tr className="bg-zinc-50/80 dark:bg-[#121215] border-b border-zinc-200 dark:border-[#27272a] font-sans font-semibold text-[11px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider whitespace-nowrap">
            {onSelectAll && (
              <th className="py-3.5 px-3 w-10 text-center shrink-0">
                <AdminTableCheckbox
                  checked={isAllSelected}
                  indeterminate={isSomeSelected}
                  onChange={onSelectAll}
                  ariaLabel={t.admin.projects.selectAllOnPage || "Pilih semua di halaman ini"}
                />
              </th>
            )}
            {onReorder && <th className="py-3.5 px-3 w-10 text-center shrink-0"><Trans>{t.admin.projects.colOrder}</Trans></th>}
            <th className="py-3.5 px-4 min-w-[220px]"><Trans>{t.admin.projects.colProjectCover}</Trans></th>
            <th className="py-3.5 px-4 hidden md:table-cell min-w-[150px]"><Trans>{t.admin.projects.colCategoryHighlight}</Trans></th>
            <th className="py-3.5 px-4 hidden lg:table-cell min-w-[160px]"><Trans>{t.admin.projects.colToolsStack}</Trans></th>
            <th className="py-3.5 px-4 hidden sm:table-cell min-w-[120px]"><Trans>{t.admin.projects.colLinks}</Trans></th>
            <th className="py-3.5 px-3 text-center hidden sm:table-cell w-20"><Trans>{t.admin.projects.colFeatured}</Trans></th>
            <th className="py-3.5 px-4 text-right w-28 shrink-0"><Trans>{t.admin.projects.colActions}</Trans></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60">
          {projects.map((p) => {
            const isSelected = selectedIds.includes(p.id);
            const cover = p.images?.[0]?.imageUrl;
            const techs = p.techStack
                ? p.techStack
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
              : [];
            const isDragging = draggedId === p.id;
            const isOver = dragOverId === p.id;

            return (
              <tr
                key={p.id}
                onDragOver={(e) => handleDragOver(e, p.id)}
                onDrop={(e) => handleDrop(e, p.id)}
                className={`transition-all group ${
                  isSelected
                    ? "bg-[#800020]/5 dark:bg-[#800020]/15"
                    : "hover:bg-zinc-50/80 dark:hover:bg-[#1f1f24]/50"
                } ${
                  isDragging ? "opacity-35 bg-[#800020]/10 scale-[0.99]" : ""
                } ${
                  isOver ? "border-t-2 border-[#800020] dark:border-[#ffb2b6]" : ""
                }`}
              >
                {/* Selection Checkbox */}
                {onSelectRow && (
                  <td className="py-3.5 px-3 text-center w-10 shrink-0">
                    <AdminTableCheckbox
                      checked={isSelected}
                      onChange={(checked) => onSelectRow(p.id, checked)}
                      ariaLabel={`Pilih proyek ${p.title}`}
                    />
                  </td>
                )}
                {/* 0. Drag Handle */}
                {onReorder && (
                  <td className="py-3 px-3 text-center w-10">
                    <Tooltip content={t.admin.projects.dragTooltip} side="top">
                      <div
                        draggable
                        onDragStart={(e) => handleDragStart(e, p.id)}
                        onDragEnd={handleDragEnd}
                        className="inline-flex p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-grab active:cursor-grabbing transition-colors"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>
                    </Tooltip>
                  </td>
                )}

                {/* 1. Proyek & Cover Thumbnail */}
                <td className="py-3.5 px-4">
                  <div className="flex items-start gap-3">
                    {/* Thumbnail preview (16:9) with Next.js Link prefetching */}
                    <Link
                      href={`/admin/projects/${p.id}`}
                      prefetch={true}
                      className="w-14 h-9 sm:w-16 sm:h-10 rounded-lg overflow-hidden shrink-0 object-cover bg-zinc-900 border border-zinc-200 dark:border-zinc-700/60 cursor-pointer group-hover:ring-2 group-hover:ring-[#800020]/40 dark:group-hover:ring-[#ffb2b6]/40 transition-all relative mt-0.5 block"
                    >
                      {cover ? (
                        <img
                          src={cover}
                          alt={p.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-600">
                          <FolderKanban className="w-4 h-4" />
                        </div>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Link
                          href={`/admin/projects/${p.id}`}
                          prefetch={true}
                          className="font-bold text-zinc-900 dark:text-white text-sm hover:text-[#800020] dark:hover:text-[#ffb2b6] cursor-pointer transition-colors truncate max-w-xs focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
                        >
                          {p.title}
                        </Link>
                        {p.isFeatured && (
                          <span className="sm:hidden text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-geist font-medium text-[11px] text-[#800020] dark:text-[#ffb2b6]/80 truncate">
                          /{p.slug}
                        </span>
                        <Tooltip content={t.admin.projects.copySlug} side="top">
                          <button
                            type="button"
                            onClick={() => handleCopySlug(p)}
                            className="p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-white transition-colors cursor-pointer"
                          >
                            {copiedId === p.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </Tooltip>
                      </div>

                      <p className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] mt-0.5 line-clamp-1 max-w-sm">
                        {p.shortDesc}
                      </p>

                      {/* Mobile metadata tags */}
                      <div className="flex items-center gap-1.5 flex-wrap mt-1 md:hidden">
                        {p.category && (
                          <span className="inline-flex items-center shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded text-[10px] font-geist font-semibold uppercase bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                            {p.category}
                          </span>
                        )}
                        {p.metricHighlight && (
                          <span className="inline-flex items-center shrink-0 whitespace-nowrap gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-geist font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <TrendingUp className="w-2.5 h-2.5" />
                            {p.metricHighlight}
                          </span>
                        )}
                        {p.demoUrl && (
                          <a
                            href={p.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center shrink-0 whitespace-nowrap gap-0.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Globe className="w-2.5 h-2.5" />
                            Live
                          </a>
                        )}
                        {p.repoUrl && (
                          <a
                            href={p.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center shrink-0 whitespace-nowrap gap-0.5 text-[10px] text-zinc-500 dark:text-zinc-400 font-medium hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <GitBranch className="w-2.5 h-2.5" />
                            Code
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* 2. Kategori & Highlight */}
                <td className="py-3.5 px-4 whitespace-nowrap hidden md:table-cell">
                  <div className="flex flex-col gap-1.5 items-start">
                    {p.category ? (
                      <span className="inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded text-[10px] font-geist font-semibold uppercase bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                        {p.category}
                      </span>
                    ) : (
                      <span className="text-zinc-400 text-[11px]">-</span>
                    )}

                    {p.metricHighlight && (
                      <span className="inline-flex items-center shrink-0 whitespace-nowrap gap-1 px-2 py-0.5 rounded text-[10px] font-geist font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        <TrendingUp className="w-2.5 h-2.5" />
                        {p.metricHighlight}
                      </span>
                    )}
                  </div>
                </td>

                {/* 3. Tech Stack */}
                <td className="py-3.5 px-4 hidden lg:table-cell">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {techs.slice(0, 3).map((t, idx) => (
                      <Badge key={idx} variant="zinc" size="sm">
                        {t}
                      </Badge>
                    ))}
                    {techs.length > 3 && (
                      <Tooltip content={techs.slice(3).join(", ")} side="top">
                        <span className="text-[10px] font-geist font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 cursor-help">
                          +{techs.length - 3}
                        </span>
                      </Tooltip>
                    )}
                  </div>
                </td>

                {/* 4. Tautan */}
                <td className="py-3.5 px-4 whitespace-nowrap hidden sm:table-cell">
                  <div className="flex flex-col gap-1 text-[11px]">
                    {p.demoUrl ? (
                      <a
                        href={p.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>{t.admin.projects.liveBadge}</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    ) : (
                      <span className="text-zinc-400 dark:text-[#71717a] text-[11px] italic">
                        {t.admin.projects.noLiveLink}
                      </span>
                    )}
                    {p.repoUrl && (
                      <a
                        href={p.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white"
                      >
                        <GitBranch className="w-3.5 h-3.5" />
                        <span>{t.admin.projects.docCode}</span>
                      </a>
                    )}
                  </div>
                </td>

                {/* 5. Quick Toggle Unggulan */}
                <td className="py-3.5 px-3 text-center whitespace-nowrap hidden sm:table-cell">
                  <Tooltip
                    content={
                      p.isFeatured
                        ? t.admin.projects.featuredToggleActive
                        : t.admin.projects.featuredToggleInactive
                    }
                    side="top"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(p)}
                      disabled={isPending}
                      className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                        p.isFeatured
                          ? "bg-amber-500/10 text-amber-500 border-amber-500/30 hover:bg-amber-500/20"
                          : "text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-transparent"
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          p.isFeatured
                            ? "fill-amber-500 text-amber-500"
                            : "hover:fill-amber-400/40"
                        }`}
                      />
                    </button>
                  </Tooltip>
                </td>

                {/* 6. Aksi */}
                <td className="py-3.5 px-4 text-right whitespace-nowrap shrink-0">
                  <div className="inline-flex items-center gap-1">
                    <Tooltip content={t.admin.projects.viewDetailTooltip} side="top">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => onPreview(p)}
                        className="p-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </Tooltip>

                    <Tooltip content={t.admin.projects.editTooltip} side="top">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => onEdit(p)}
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
                          onClick: () => onDuplicate(p),
                          disabled: isPending,
                        },
                        {
                          label: p.isFeatured
                            ? t.admin.projects.featuredToggleActive
                            : t.admin.projects.featuredToggleInactive,
                          icon: <Star className="w-4 h-4" />,
                          onClick: () => onToggleFeatured(p),
                        },
                        ...(p.demoUrl
                          ? [
                              {
                                label: t.admin.projects.openLiveTooltip,
                                icon: <Globe className="w-4 h-4" />,
                                href: p.demoUrl,
                                external: true,
                              },
                            ]
                          : []),
                        ...(p.repoUrl
                          ? [
                              {
                                label: t.admin.projects.openRepoTooltip,
                                icon: <GitBranch className="w-4 h-4" />,
                                href: p.repoUrl,
                                external: true,
                              },
                            ]
                          : []),
                        { separator: true },
                        {
                          label: t.admin.projects.deleteTooltip,
                          icon: <Trash2 className="w-4 h-4" />,
                          variant: "danger" as const,
                          onClick: () => onDelete(p),
                          disabled: isPending,
                        },
                      ]}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

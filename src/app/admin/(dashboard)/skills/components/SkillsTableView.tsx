"use client";

import React from "react";
import Link from "next/link";
import { Edit2, Trash2, Copy, ImageIcon, Hash, Eye, Star, GripVertical } from "lucide-react";
import { TechIcon, Tooltip, Button } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { SkillItem } from "./SkillsCardView";

interface SkillsTableViewProps {
  skills: SkillItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onPreview?: (skill: SkillItem) => void;
  onEdit: (skill: SkillItem) => void;
  onDelete: (skill: SkillItem) => void;
  onDuplicate: (skill: SkillItem) => void;
  onToggleFeatured?: (skill: SkillItem) => void;
  onReorder?: (fromId: number, toId: number) => void;
  isPending: boolean;
}

export function SkillsTableView({
  skills,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onPreview,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleFeatured,
  onReorder,
  isPending,
}: SkillsTableViewProps) {
  const { t } = useLanguage();
  const sDict = t.admin.skills;

  const isAllSelected =
    skills.length > 0 && skills.every((s) => selectedIds.includes(s.id));
  const isSomeSelected =
    skills.some((s) => selectedIds.includes(s.id)) && !isAllSelected;

  const [draggedId, setDraggedId] = React.useState<number | null>(null);
  const [dragOverId, setDragOverId] = React.useState<number | null>(null);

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

  return (
    <div className="overflow-x-auto w-full table-scrollbar">
      <table className="w-full text-left text-xs min-w-[760px]">
        <thead>
          <tr className="bg-zinc-50/80 dark:bg-[#121215] border-b border-zinc-200 dark:border-[#27272a] font-sans font-semibold text-[11px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider whitespace-nowrap">
            {onSelectAll && (
              <th className="py-3.5 px-3 w-10 text-center shrink-0">
                <div className="flex items-center justify-center">
                  <AdminTableCheckbox
                    checked={isAllSelected}
                    indeterminate={isSomeSelected}
                    onChange={onSelectAll}
                    ariaLabel={sDict.selectAllOnPage}
                  />
                </div>
              </th>
            )}
            {onReorder && <th className="py-3.5 px-3 w-10 text-center shrink-0">{sDict.colOrder}</th>}
            <th className="py-3.5 px-4 min-w-[180px]">{sDict.colTech}</th>
            <th className="py-3.5 px-4 hidden md:table-cell min-w-[140px]">{sDict.colCategory}</th>
            <th className="py-3.5 px-4 hidden sm:table-cell min-w-[110px]">{sDict.colStatus}</th>
            <th className="py-3.5 px-3 text-center hidden lg:table-cell w-28">{sDict.colProficiency}</th>
            <th className="py-3.5 px-3 text-center hidden sm:table-cell w-20">{sDict.colOrder}</th>
            <th className="py-3.5 px-4 text-right w-28 shrink-0">{sDict.colActions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60">
          {skills.map((s) => {
            const isDragging = draggedId === s.id;
            const isOver = dragOverId === s.id;

            return (
              <tr
                key={s.id}
                onDragOver={(e) => handleDragOver(e, s.id)}
                onDrop={(e) => handleDrop(e, s.id)}
                className={`transition-all group ${
                  isDragging ? "opacity-35 bg-[#800020]/10 scale-[0.99]" : ""
                } ${
                  isOver && !isDragging
                    ? "border-t-2 border-[#800020] bg-[#800020]/5 dark:bg-[#800020]/10"
                    : "hover:bg-zinc-50/80 dark:hover:bg-[#1f1f24]/50"
                }`}
              >
                {/* Selection Checkbox */}
                {onSelectRow && (
                  <td
                    onClick={(e) => e.stopPropagation()}
                    className="py-3.5 px-3 text-center shrink-0"
                  >
                    <div className="flex items-center justify-center">
                      <AdminTableCheckbox
                        checked={selectedIds.includes(s.id)}
                        onChange={(checked) => onSelectRow(s.id, checked)}
                        ariaLabel={`Pilih ${s.name}`}
                      />
                    </div>
                  </td>
                )}

                {/* Drag Handle */}
                {onReorder && (
                  <td className="py-3.5 px-2 text-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                    <Tooltip content={sDict.dragTooltip} side="right">
                      <div
                        draggable={Boolean(onReorder)}
                        onDragStart={(e) => handleDragStart(e, s.id)}
                        onDragEnd={handleDragEnd}
                        className="flex items-center justify-center p-1 rounded-md hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 cursor-grab active:cursor-grabbing transition-transform active:scale-95"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>
                    </Tooltip>
                  </td>
                )}

                {/* 1. Icon & Name */}
                <td className="py-3 px-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-[#1c1c22] border border-zinc-200 dark:border-[#2a2b30] flex items-center justify-center p-2 shrink-0 group-hover:scale-105 transition-transform mt-0.5">
                      <TechIcon
                        name={s.iconName}
                        imageUrl={s.imageUrl}
                        className="w-5 h-5"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/skills/${s.id}`}
                        prefetch={true}
                        className="font-bold text-zinc-900 dark:text-white text-xs sm:text-sm uppercase tracking-wider block font-geist hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
                      >
                        {s.name}
                      </Link>
                      <span className="text-[10px] text-zinc-400 font-sans block">
                        {s.iconName || "Nextjs"}
                      </span>
                      {/* Mobile inline chips */}
                      <div className="flex items-center gap-1.5 flex-wrap mt-1 md:hidden">
                        {s.category && (
                          <span className="inline-flex items-center shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded text-[10px] font-geist font-medium bg-zinc-100 dark:bg-[#202025] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/5">
                            {s.category}
                          </span>
                        )}
                        {s.isFeatured && (
                          <span className="sm:hidden inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            {sDict.featuredBadge}
                          </span>
                        )}
                        <span className="lg:hidden inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {s.proficiency ?? 85}%
                        </span>
                      </div>
                    </div>
                  </div>
                </td>

                {/* 2. Category */}
                <td className="py-3 px-4 whitespace-nowrap hidden md:table-cell">
                  {s.category ? (
                    <span className="inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded text-[10px] font-geist font-medium bg-zinc-100 dark:bg-[#202025] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/5">
                      {s.category}
                    </span>
                  ) : (
                    <span className="text-zinc-400 italic text-[11px]">-</span>
                  )}
                </td>

                {/* 3. Status & Unggulan */}
                <td className="py-3 px-4 whitespace-nowrap hidden sm:table-cell">
                  <div className="flex items-center gap-2">
                    {onToggleFeatured && (
                      <Tooltip
                        content={s.isFeatured ? sDict.starUnfeaturedTooltip : sDict.starFeaturedTooltip}
                        side="top"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleFeatured(s)}
                          className={`p-1 rounded-md transition-colors ${
                            s.isFeatured
                              ? "text-amber-500 hover:text-amber-600 bg-amber-500/10"
                              : "text-zinc-300 dark:text-zinc-600 hover:text-zinc-500"
                          }`}
                          aria-label={s.isFeatured ? sDict.starUnfeaturedTooltip : sDict.starFeaturedTooltip}
                        >
                          <Star className={`w-3.5 h-3.5 ${s.isFeatured ? "fill-current" : ""}`} />
                        </button>
                      </Tooltip>
                    )}
                  {s.isFeatured ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      {sDict.featuredBadge}
                    </span>
                  ) : s.imageUrl ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-geist font-semibold bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40">
                      <ImageIcon className="w-2.5 h-2.5" />
                      {sDict.customLogoBadge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-geist font-medium text-zinc-500 dark:text-zinc-400">
                      {sDict.officialSvgBadge}
                    </span>
                  )}
                </div>
              </td>

              {/* 4. Proficiency */}
              <td className="py-3 px-3 text-center whitespace-nowrap hidden lg:table-cell">
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {s.proficiency ?? 85}%
                </span>
              </td>

              {/* 5. Order */}
              <td className="py-3 px-3 text-center whitespace-nowrap hidden sm:table-cell">
                <span className="text-xs font-geist font-bold text-zinc-700 dark:text-zinc-300">
                  #{s.order}
                </span>
              </td>

              {/* 6. Actions */}
              <td className="py-3 px-4 text-right whitespace-nowrap shrink-0">
                <div className="inline-flex items-center gap-1">
                  <Tooltip content={sDict.viewDetailTooltip} side="top">
                    <Link href={`/admin/skills/${s.id}`} prefetch={true}>
                      <Button
                        variant="secondary"
                        size="xs"
                        className="p-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </Tooltip>

                  <Tooltip content={sDict.editTooltip} side="top">
                    <Link href={`/admin/skills/${s.id}/edit`} prefetch={true}>
                      <Button
                        variant="secondary"
                        size="xs"
                        className="p-1.5"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </Tooltip>

                  <AdminActionMenu
                    mode="dots"
                    size="xs"
                    variant="ghost"
                    align="end"
                    ariaLabel={sDict.colActions || "Aksi Keahlian"}
                    items={[
                      {
                        label: sDict.duplicateTooltip,
                        icon: <Copy className="w-4 h-4" />,
                        onClick: () => onDuplicate(s),
                        disabled: isPending,
                      },
                      ...(onToggleFeatured
                        ? [
                            {
                              label: s.isFeatured
                                ? sDict.starUnfeaturedTooltip
                                : sDict.starFeaturedTooltip,
                              icon: <Star className="w-4 h-4" />,
                              onClick: () => onToggleFeatured(s),
                            },
                          ]
                        : []),
                      { separator: true },
                      {
                        label: sDict.deleteTooltip,
                        icon: <Trash2 className="w-4 h-4" />,
                        variant: "danger" as const,
                        onClick: () => onDelete(s),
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

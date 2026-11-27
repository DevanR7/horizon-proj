"use client";

import React from "react";
import Link from "next/link";
import { Edit2, Trash2, Copy, Hash, Eye, Star, Gauge } from "lucide-react";
import { TechIcon, Tooltip, Button } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

export interface SkillItem {
  id: number;
  name: string;
  category: string | null;
  iconName: string | null;
  imageUrl?: string | null;
  order: number;
  description?: string | null;
  isFeatured?: boolean;
  proficiency?: number | null;
}

interface SkillsCardViewProps {
  skills: SkillItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onPreview?: (skill: SkillItem) => void;
  onEdit: (skill: SkillItem) => void;
  onDelete: (skill: SkillItem) => void;
  onDuplicate: (skill: SkillItem) => void;
  onToggleFeatured?: (skill: SkillItem) => void;
  isPending: boolean;
}

export function SkillsCardView({
  skills,
  selectedIds = [],
  onSelectRow,
  onPreview,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleFeatured,
  isPending,
}: SkillsCardViewProps) {
  const { t } = useLanguage();
  const sDict = t.admin.skills;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
      {skills.map((s) => (
        <div
          key={s.id}
          className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/30 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-3 group relative"
        >
          {/* Top Row: Icon + Name + Category + Featured Star */}
          <div className="flex items-start gap-3 min-w-0">
            {/* Tech Icon Container */}
            <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-[#131316] border border-zinc-200 dark:border-[#27272a] flex items-center justify-center p-2.5 shrink-0 group-hover:scale-110 transition-transform">
              <TechIcon
                name={s.iconName}
                imageUrl={s.imageUrl}
                className="w-6 h-6"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider truncate font-geist">
                  {s.name}
                </h4>
                <div className="flex items-center gap-1 shrink-0">
                  {onToggleFeatured && (
                    <Tooltip
                      content={s.isFeatured ? sDict.starUnfeaturedTooltip : sDict.starFeaturedTooltip}
                      side="top"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFeatured(s);
                        }}
                        aria-label={s.isFeatured ? sDict.starUnfeaturedTooltip : sDict.starFeaturedTooltip}
                        className={`p-1 rounded-md transition-colors cursor-pointer ${
                          s.isFeatured
                            ? "text-amber-500 hover:text-amber-600 bg-amber-500/10"
                            : "text-zinc-300 dark:text-zinc-600 hover:text-zinc-500"
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${s.isFeatured ? "fill-current" : ""}`} />
                      </button>
                    </Tooltip>
                  )}
                  <span className="text-[10px] font-geist font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-[#202025] text-zinc-500 border border-zinc-200/60 dark:border-white/5">
                    #{s.order}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                {s.category ? (
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                    {s.category}
                  </span>
                ) : (
                  <span className="text-[11px] text-zinc-400 italic">{sDict.categoryGeneral}</span>
                )}

                {s.imageUrl ? (
                  <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[9px] font-geist font-medium px-1.5 py-0.5 rounded-full bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40">
                    {sDict.customLogoBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[9px] font-geist font-medium px-1.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400">
                    {sDict.officialSvgBadge}
                  </span>
                )}

                <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  {s.proficiency ?? 85}%
                </span>
              </div>
            </div>
          </div>

          {/* Proficiency Mini Progress Bar */}
          <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#800020] to-[#c29b72] transition-all duration-300"
              style={{ width: `${s.proficiency ?? 85}%` }}
            />
          </div>

          {/* Bottom Row: Actions */}
          <div className="pt-2 border-t border-zinc-100 dark:border-[#27272a]/60 flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 font-sans">
              Icon: {s.iconName || "Nextjs"}
            </span>

            <div className="flex items-center gap-1">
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

              {onSelectRow && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-700/60 flex items-center"
                  title={`Pilih ${s.name}`}
                >
                  <AdminTableCheckbox
                    checked={selectedIds.includes(s.id)}
                    onChange={(checked) => onSelectRow(s.id, checked)}
                    ariaLabel={`Pilih keahlian ${s.name}`}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

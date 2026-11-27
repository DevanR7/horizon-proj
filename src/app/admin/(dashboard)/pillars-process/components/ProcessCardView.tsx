"use client";

import React from "react";
import Link from "next/link";
import { Edit2, Trash2, Copy, Eye, CheckCircle2, Milestone } from "lucide-react";
import { Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { StepItem } from "../types";
import { renderPillarOrStepIcon } from "./iconMap";

interface ProcessCardViewProps {
  steps: StepItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onEdit: (item: StepItem) => void;
  onDelete: (item: StepItem) => void;
  onPreview: (item: StepItem) => void;
  onDuplicate: (item: StepItem) => void;
  isPending: boolean;
}

export function ProcessCardView({
  steps,
  selectedIds = [],
  onSelectRow,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  isPending,
}: ProcessCardViewProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.pillarsProcess;
  const getPhaseColorClasses = (index: number) => {
    const colors = [
      "text-[#800020] dark:text-[#ffb2b6] bg-rose-50/70 dark:bg-[#6b081e]/20 border-rose-200/80 dark:border-[#800020]/40",
      "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
      "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
      "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {steps.map((s, idx) => (
        <div
          key={s.id}
          className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/30 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div>
            {/* Header: Step Number, Phase, Icon, Actions */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center border font-geist text-xl font-black tracking-tight shadow-xs ${getPhaseColorClasses(
                    idx
                  )}`}
                >
                  {s.stepNumber}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-geist font-semibold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700/60">
                      {language === "id" && s.phaseId ? s.phaseId : s.phase}
                    </span>
                    <span className="text-[10px] font-sans text-zinc-400">
                      #{s.order}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-sans text-zinc-500">
                    {renderPillarOrStepIcon(s.iconName, "w-3.5 h-3.5 text-zinc-400")}
                    <span>{sDict.iconLabel} {s.iconName || "Search"}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1">
                <Tooltip content={sDict.previewTooltip} side="top">
                  <Link href={`/admin/pillars-process/process/${s.id}`} prefetch={true}>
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
                  <Link href={`/admin/pillars-process/process/${s.id}/edit`} prefetch={true}>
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
                  ariaLabel={sDict.colActions || "Aksi Langkah"}
                  items={[
                    {
                      label: sDict.duplicateTooltip,
                      icon: <Copy className="w-4 h-4" />,
                      onClick: () => onDuplicate(s),
                      disabled: isPending,
                    },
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
            </div>

            {/* Title & Description */}
            <div className="mb-2">
              <Link
                href={`/admin/pillars-process/process/${s.id}`}
                prefetch={true}
                className="font-geist text-base font-bold text-zinc-900 dark:text-white block cursor-pointer hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
              >
                {language === "id" && s.titleId ? s.titleId : s.title}
              </Link>
              {language === "id" && s.titleId ? (
                s.title && s.title !== s.titleId ? (
                  <div className="text-xs font-sans text-zinc-400 mt-0.5 flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-zinc-400 font-semibold">[EN]</span>
                    <span>{s.title}</span>
                  </div>
                ) : null
              ) : (
                s.titleId && (
                  <div className="text-xs font-sans text-[#800020] dark:text-[#ffb2b6] mt-0.5 flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[#800020] font-semibold">[ID]</span>
                    <span>{s.titleId}</span>
                  </div>
                )
              )}
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans mb-3 line-clamp-3">
              {language === "id" && s.descriptionId ? s.descriptionId : s.description}
            </p>

            {/* Micro-tags */}
            {s.tags && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {(language === "id" && s.tagsId ? s.tagsId : s.tags)
                  .split(",")
                  .map((t, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/60"
                    >
                      {t.trim()}
                    </span>
                  ))}
              </div>
            )}
          </div>

          {/* Bottom Strip: Deliverable Badge & Bottom-Right Checkbox */}
          <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px] font-sans gap-2 mt-auto">
            {(s.deliverable || s.deliverableId) ? (
              <div className="flex items-center gap-1.5 truncate min-w-0">
                <span className="text-zinc-400 font-geist text-[10px] uppercase tracking-wider shrink-0">
                  {sDict.deliverableHeading}:
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium font-sans text-[11px] truncate">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span className="truncate max-w-[180px]">
                    {language === "id" && s.deliverableId ? s.deliverableId : s.deliverable}
                  </span>
                </span>
              </div>
            ) : (
              <span className="text-[10px] text-zinc-400 italic">
                {sDict.noDeliverable}
              </span>
            )}

            <div className="flex items-center gap-2 shrink-0">
              {s.previewType && (
                <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40">
                  {s.previewType}
                </span>
              )}
              {onSelectRow && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-700/60 flex items-center"
                  title={`Pilih ${s.title}`}
                >
                  <AdminTableCheckbox
                    checked={selectedIds.includes(s.id)}
                    onChange={(checked) => onSelectRow(s.id, checked)}
                    ariaLabel={`Pilih langkah ${s.title}`}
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

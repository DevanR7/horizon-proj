"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Edit2, Trash2, Copy, Eye, CheckCircle2, GripVertical } from "lucide-react";
import { Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { StepItem } from "../types";
import { renderPillarOrStepIcon } from "./iconMap";

interface ProcessTableViewProps {
  steps: StepItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onEdit: (item: StepItem) => void;
  onDelete: (item: StepItem) => void;
  onPreview: (item: StepItem) => void;
  onDuplicate: (item: StepItem) => void;
  onReorder?: (fromId: number, toId: number) => void;
  isPending: boolean;
}

export function ProcessTableView({
  steps,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  onReorder,
  isPending,
}: ProcessTableViewProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  const isAllSelected =
    steps.length > 0 && steps.every((s) => selectedIds.includes(s.id));
  const isSomeSelected =
    steps.some((s) => selectedIds.includes(s.id)) && !isAllSelected;

  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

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
      <table className="w-full text-left border-collapse text-xs min-w-[780px]">
        <thead>
          <tr className="border-b border-zinc-200 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121215]/50 text-zinc-500 dark:text-zinc-400 font-geist font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">
            {onSelectAll && (
              <th className="py-3 px-3 w-10 text-center shrink-0">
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
            {onReorder && <th className="py-3 px-3 w-10 text-center shrink-0">{sDict.colOrder}</th>}
            <th className="py-3 px-4 font-semibold w-16 text-center">{sDict.colStep}</th>
            <th className="py-3 px-4 font-semibold hidden md:table-cell min-w-[130px]">{sDict.phaseBadge}</th>
            <th className="py-3 px-4 font-semibold min-w-[180px]">{sDict.colTitle}</th>
            <th className="py-3 px-4 font-semibold hidden lg:table-cell min-w-[180px]">{sDict.colDescription}</th>
            <th className="py-3 px-4 font-semibold hidden sm:table-cell min-w-[140px]">{sDict.colDeliverable}</th>
            <th className="py-3 px-4 font-semibold text-right w-24 shrink-0">{sDict.colActions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60 font-sans">
          {steps.map((s) => {
            const isDragging = draggedId === s.id;
            const isOver = dragOverId === s.id;

            return (
              <tr
                key={s.id}
                onDragOver={(e) => handleDragOver(e, s.id)}
                onDrop={(e) => handleDrop(e, s.id)}
                className={`hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30 transition-all group ${
                  isDragging ? "opacity-35 bg-[#800020]/10 scale-[0.99]" : ""
                } ${
                  isOver ? "border-t-2 border-[#800020]" : ""
                }`}
              >
                {/* Selection Checkbox */}
                {onSelectRow && (
                  <td
                    onClick={(e) => e.stopPropagation()}
                    className="py-3 px-3 text-center shrink-0"
                  >
                    <div className="flex items-center justify-center">
                      <AdminTableCheckbox
                        checked={selectedIds.includes(s.id)}
                        onChange={(checked) => onSelectRow(s.id, checked)}
                        ariaLabel={`Pilih langkah ${s.title}`}
                      />
                    </div>
                  </td>
                )}

                {/* 0. Drag Handle */}
                {onReorder && (
                  <td className="py-3 px-3 text-center w-10 shrink-0">
                    <Tooltip content={sDict.dragHandleTooltip} side="top">
                      <div
                        draggable
                        onDragStart={(e) => handleDragStart(e, s.id)}
                        onDragEnd={handleDragEnd}
                        className="inline-flex p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-grab active:cursor-grabbing transition-colors"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>
                    </Tooltip>
                  </td>
                )}
              {/* Step Number Badge */}
              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                <span className="inline-flex items-center shrink-0 whitespace-nowrap font-geist text-base font-extrabold text-[#800020] dark:text-[#ffb2b6] px-2 py-0.5 rounded bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40">
                  {s.stepNumber}
                </span>
              </td>

              {/* Phase */}
              <td className="py-3.5 px-4 hidden md:table-cell">
                <div className="font-geist text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {language === "id" && s.phaseId ? s.phaseId : s.phase}
                </div>
                {language === "id" && s.phaseId ? (
                  s.phase && s.phase !== s.phaseId ? (
                    <div className="text-[10px] font-sans text-zinc-400 flex items-center gap-1 mt-0.5">
                      <span className="font-mono text-[9px] text-zinc-400 font-semibold">[EN]</span>
                      <span>{s.phase}</span>
                    </div>
                  ) : null
                ) : (
                  s.phaseId && (
                    <div className="text-[10px] font-sans text-[#800020] dark:text-[#ffb2b6] flex items-center gap-1 mt-0.5">
                      <span className="font-mono text-[9px] text-[#800020] font-semibold">[ID]</span>
                      <span>{s.phaseId}</span>
                    </div>
                  )
                )}
                <div className="text-[10px] font-sans text-zinc-400 mt-0.5">
                  #{s.order}
                </div>
              </td>

              {/* Icon & Title */}
              <td className="py-3.5 px-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 mt-0.5">
                    {renderPillarOrStepIcon(s.iconName, "w-4 h-4")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/pillars-process/process/${s.id}`}
                      prefetch={true}
                      className="font-bold text-zinc-900 dark:text-white block cursor-pointer hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
                    >
                      {language === "id" && s.titleId ? s.titleId : s.title}
                    </Link>
                    {language === "id" && s.titleId ? (
                      s.title && s.title !== s.titleId ? (
                        <div className="text-[11px] font-sans text-zinc-400 flex items-center gap-1 mt-0.5">
                          <span className="font-mono text-[9px] text-zinc-400 font-semibold">[EN]</span>
                          <span>{s.title}</span>
                        </div>
                      ) : null
                    ) : (
                      s.titleId && (
                        <div className="text-[11px] font-sans text-[#800020] dark:text-[#ffb2b6] flex items-center gap-1 mt-0.5">
                          <span className="font-mono text-[9px] text-[#800020] font-semibold">[ID]</span>
                          <span>{s.titleId}</span>
                        </div>
                      )
                    )}
                    {/* Mobile phase badge & deliverables */}
                    <div className="flex items-center gap-1.5 flex-wrap mt-1 md:hidden">
                      <span className="text-[10px] font-geist font-medium px-1.5 py-0.5 rounded bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6]">
                        {language === "id" && s.phaseId ? s.phaseId : s.phase}
                      </span>
                      {(s.deliverable || s.deliverableId) && (
                        <span className="sm:hidden text-[10px] font-sans text-emerald-600 dark:text-emerald-400 font-medium">
                          ✓ {language === "id" && s.deliverableId ? s.deliverableId : s.deliverable}
                        </span>
                      )}
                    </div>
                    {s.tags && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(language === "id" && s.tagsId ? s.tagsId : s.tags)
                          .split(",")
                          .slice(0, 2)
                          .map((t, i) => (
                            <span
                              key={i}
                              className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200/60 dark:border-zinc-700/60"
                            >
                              {t.trim()}
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              </td>

              {/* Description */}
              <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300 hidden lg:table-cell">
                <p className="line-clamp-2 leading-relaxed">
                  {language === "id" && s.descriptionId ? s.descriptionId : s.description}
                </p>
                {language === "id" && s.descriptionId ? (
                  s.description && s.description !== s.descriptionId ? (
                    <p className="line-clamp-1 leading-relaxed text-[11px] text-zinc-400 mt-0.5 italic">
                      EN: {s.description}
                    </p>
                  ) : null
                ) : (
                  s.descriptionId && (
                    <p className="line-clamp-1 leading-relaxed text-[11px] text-zinc-400 mt-0.5 italic">
                      ID: {s.descriptionId}
                    </p>
                  )
                )}
              </td>

              {/* Deliverable */}
              <td className="py-3.5 px-4 hidden sm:table-cell">
                {(s.deliverable || s.deliverableId) ? (
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-sans px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[180px]">
                        {language === "id" && s.deliverableId ? s.deliverableId : s.deliverable}
                      </span>
                    </span>
                    {s.previewType && (
                      <div className="text-[9px] font-mono font-semibold text-[#800020] dark:text-[#ffb2b6] uppercase">
                        Preview: {s.previewType}
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-[11px] text-zinc-400 italic font-sans">-</span>
                )}
              </td>

              {/* Actions */}
              <td className="py-3.5 px-4 text-right shrink-0 whitespace-nowrap">
                <div className="flex items-center justify-end gap-1">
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
              </td>
            </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Edit2, Trash2, Copy, Eye, CheckCircle2, GripVertical } from "lucide-react";
import { Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { MetricItem } from "./MetricsStatsCards";
import { useLanguage } from "@/context/LanguageContext";

interface MetricTableViewProps {
  metrics: MetricItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onEdit: (m: MetricItem) => void;
  onDelete: (m: MetricItem) => void;
  onPreview: (m: MetricItem) => void;
  onDuplicate: (m: MetricItem) => void;
  onReorder?: (fromId: number, toId: number) => void;
  isPending: boolean;
}

export function MetricTableView({
  metrics,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  onReorder,
  isPending,
}: MetricTableViewProps) {
  const { t } = useLanguage();
  const sDict = t.admin.metrics;

  const isAllSelected =
    metrics.length > 0 && metrics.every((m) => selectedIds.includes(m.id));
  const isSomeSelected =
    metrics.some((m) => selectedIds.includes(m.id)) && !isAllSelected;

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
      <table className="w-full text-left border-collapse text-xs min-w-[760px]">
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
            <th className="py-3 px-4 font-semibold w-16 text-center hidden sm:table-cell">{sDict.colOrder}</th>
            <th className="py-3 px-4 font-semibold min-w-[150px]">{sDict.colLabel}</th>
            <th className="py-3 px-4 font-semibold hidden md:table-cell min-w-[90px]">{sDict.colTargetValue}</th>
            <th className="py-3 px-4 font-semibold hidden lg:table-cell min-w-[130px]">{sDict.colFormatAffixes}</th>
            <th className="py-3 px-4 font-semibold min-w-[110px]">{sDict.colLivePreview}</th>
            <th className="py-3 px-4 font-semibold hidden md:table-cell min-w-[110px]">{sDict.colPlacement}</th>
            <th className="py-3 px-4 font-semibold text-right w-24 shrink-0">{sDict.colActions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60 font-sans">
          {metrics.map((m, idx) => {
            const formattedVal =
              m.decimals && m.decimals > 0
                ? m.value.toFixed(m.decimals)
                : m.value.toString();

            const isTopFour = idx < 4;
            const isDragging = draggedId === m.id;
            const isOver = dragOverId === m.id;

            return (
              <tr
                key={m.id}
                onDragOver={(e) => handleDragOver(e, m.id)}
                onDrop={(e) => handleDrop(e, m.id)}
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
                        checked={selectedIds.includes(m.id)}
                        onChange={(checked) => onSelectRow(m.id, checked)}
                        ariaLabel={`Pilih metrik ${m.label}`}
                      />
                    </div>
                  </td>
                )}

                {/* 0. Drag Handle */}
                {onReorder && (
                  <td className="py-3 px-3 text-center w-10">
                    <Tooltip content={sDict.dragTooltip} side="top">
                      <div
                        draggable
                        onDragStart={(e) => handleDragStart(e, m.id)}
                        onDragEnd={handleDragEnd}
                        className="inline-flex p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-grab active:cursor-grabbing transition-colors"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>
                    </Tooltip>
                  </td>
                )}
                {/* Order */}
                <td className="py-3.5 px-4 text-center font-geist font-bold text-zinc-400 hidden sm:table-cell">
                  <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 text-xs">
                    #{m.order}
                  </span>
                </td>

                {/* Label */}
                <td className="py-3.5 px-4">
                  <Link
                    href={`/admin/metrics/${m.id}`}
                    prefetch={true}
                    className="font-bold text-zinc-900 dark:text-white cursor-pointer hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors uppercase tracking-wider block focus-visible:outline-none focus-visible:underline"
                  >
                    {m.label}
                  </Link>
                  <div className="text-[10px] font-sans text-zinc-400 flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span>ID #{m.id}</span>
                    <span className="sm:hidden font-semibold text-zinc-500">#{m.order}</span>
                    <span className="md:hidden">
                      {idx === 0 ? (
                        <span className="text-[#800020] dark:text-[#ffb2b6] font-medium">{sDict.slotHero}</span>
                      ) : isTopFour ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">{sDict.slotStrip.replace("{slot}", String(idx + 1))}</span>
                      ) : (
                        <span className="text-zinc-400">{sDict.slotReserve.replace("{slot}", String(idx + 1))}</span>
                      )}
                    </span>
                  </div>
                </td>

                {/* Raw Value */}
                <td className="py-3.5 px-4 font-geist font-bold text-zinc-800 dark:text-zinc-200 hidden md:table-cell">
                  {m.value}
                </td>

                {/* Affixes (Prefix / Suffix / Decimals) */}
                <td className="py-3.5 px-4 font-sans text-[11px] text-zinc-500 hidden lg:table-cell">
                  <span>Pre: {m.prefix || "-"}</span> &bull;{" "}
                  <span>Suf: {m.suffix || "-"}</span> &bull;{" "}
                  <span>Dec: {m.decimals}</span>
                </td>

                {/* Live Rendered Badge */}
                <td className="py-3.5 px-4">
                  <span className="inline-flex items-baseline px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-geist text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white">
                    {m.prefix && (
                      <span className="text-zinc-500 mr-0.5 text-xs font-normal">{m.prefix}</span>
                    )}
                    <span>{formattedVal}</span>
                    {m.suffix && (
                      <span className="text-[#800020] dark:text-[#ffb2b6] ml-0.5 text-xs sm:text-sm">
                        {m.suffix}
                      </span>
                    )}
                  </span>
                </td>

                {/* Placement */}
                <td className="py-3.5 px-4 hidden md:table-cell whitespace-nowrap">
                  {idx === 0 ? (
                    <span className="inline-flex items-center shrink-0 whitespace-nowrap gap-1 text-[10px] font-geist px-2 py-0.5 rounded-full bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/40 font-semibold">
                      {sDict.slotHero}
                    </span>
                  ) : isTopFour ? (
                    <span className="inline-flex items-center shrink-0 whitespace-nowrap gap-1 text-[10px] font-geist px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">
                      {sDict.slotStrip.replace("{slot}", String(idx + 1))}
                    </span>
                  ) : (
                    <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-sans text-zinc-400">
                      {sDict.slotReserve.replace("{slot}", String(idx + 1))}
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="py-3.5 px-4 text-right shrink-0 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1">
                    <Tooltip content={sDict.previewTooltip} side="top">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => onPreview(m)}
                        className="p-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </Tooltip>

                    <Tooltip content={sDict.editTooltip} side="top">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => onEdit(m)}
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
                      ariaLabel={sDict.colActions || "Aksi Metrik"}
                      items={[
                        {
                          label: sDict.duplicateTooltip,
                          icon: <Copy className="w-4 h-4" />,
                          onClick: () => onDuplicate(m),
                          disabled: isPending,
                        },
                        { separator: true },
                        {
                          label: sDict.deleteTooltip,
                          icon: <Trash2 className="w-4 h-4" />,
                          variant: "danger" as const,
                          onClick: () => onDelete(m),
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

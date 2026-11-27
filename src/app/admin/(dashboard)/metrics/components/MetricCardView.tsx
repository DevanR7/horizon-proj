"use client";

import React from "react";
import Link from "next/link";
import { Edit2, Trash2, Copy, Eye } from "lucide-react";
import { Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { MetricItem } from "./MetricsStatsCards";
import { useLanguage } from "@/context/LanguageContext";

interface MetricCardViewProps {
  metrics: MetricItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onEdit: (m: MetricItem) => void;
  onDelete: (m: MetricItem) => void;
  onPreview: (m: MetricItem) => void;
  onDuplicate: (m: MetricItem) => void;
  isPending: boolean;
}

export function MetricCardView({
  metrics,
  selectedIds = [],
  onSelectRow,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  isPending,
}: MetricCardViewProps) {
  const { t } = useLanguage();
  const sDict = t.admin.metrics;

  const getSlotBadge = (order: number, index: number) => {
    if (index === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 text-[10px] font-geist px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/40 font-semibold whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-[#800020] dark:bg-[#ffb2b6]" />
          {sDict.slotHero}
        </span>
      );
    }
    if (index < 4) {
      return (
        <span className="inline-flex items-center gap-1.5 text-[10px] font-geist px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {sDict.slotStrip.replace("{slot}", String(index + 1))}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-geist px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-700/60 font-medium whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
        {sDict.slotReserve.replace("{slot}", String(index + 1))}
      </span>
    );
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {metrics.map((m, idx) => {
        const formattedVal =
          m.decimals && m.decimals > 0
            ? m.value.toFixed(m.decimals)
            : m.value.toString();

        return (
          <div
            key={m.id}
            className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] hover:border-[#800020]/50 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Header: Order & Actions */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-geist text-xs font-bold text-zinc-400 px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60">
                  #{m.order}
                </span>

                {/* Quick Action Toolbar */}
                <div className="flex items-center gap-1 shrink-0">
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
              </div>

              {/* Dedicated Slot Badge Row */}
              <div className="mb-2">
                {getSlotBadge(m.order, idx)}
              </div>

              {/* Huge Rendered Counter Value */}
              <Link
                href={`/admin/metrics/${m.id}`}
                prefetch={true}
                className="font-geist text-4xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-baseline cursor-pointer hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors my-2 focus-visible:outline-none focus-visible:underline"
              >
                {m.prefix && (
                  <span className="text-zinc-400 dark:text-zinc-500 mr-1 text-2xl sm:text-3xl font-normal">
                    {m.prefix}
                  </span>
                )}
                <span className="tabular-nums font-geist">{formattedVal}</span>
                {m.suffix && (
                  <span className="text-[#800020] dark:text-[#ffb2b6] ml-1 text-3xl sm:text-4xl transition-colors">
                    {m.suffix}
                  </span>
                )}
              </Link>
            </div>

            {/* Label Strip */}
            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider text-[11px] truncate">
                {m.label}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {m.decimals > 0 && (
                  <span className="font-sans text-[10px] text-zinc-400">
                    {m.decimals} {sDict.decimalsUnit}
                  </span>
                )}
                {onSelectRow && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-700/60 flex items-center"
                    title={`Pilih ${m.label}`}
                  >
                    <AdminTableCheckbox
                      checked={selectedIds.includes(m.id)}
                      onChange={(checked) => onSelectRow(m.id, checked)}
                      ariaLabel={`Pilih metrik ${m.label}`}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

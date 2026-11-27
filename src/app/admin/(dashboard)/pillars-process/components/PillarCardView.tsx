import React from "react";
import Link from "next/link";
import { Edit2, Trash2, Copy, Eye, CheckCircle2 } from "lucide-react";
import { Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem } from "../types";
import { renderPillarOrStepIcon } from "./iconMap";

interface PillarCardViewProps {
  pillars: PillarItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onEdit: (item: PillarItem) => void;
  onDelete: (item: PillarItem) => void;
  onPreview: (item: PillarItem) => void;
  onDuplicate: (item: PillarItem) => void;
  isPending: boolean;
}

export function PillarCardView({
  pillars,
  selectedIds = [],
  onSelectRow,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  isPending,
}: PillarCardViewProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  const getIconColorClasses = (index: number) => {
    const colors = [
      "text-[#800020] dark:text-[#ffb2b6] bg-rose-50/70 dark:bg-[#6b081e]/20 border-rose-200/80 dark:border-[#800020]/40",
      "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
      "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {pillars.map((p, idx) => {
        const specsList = p.specs
          ? p.specs
              .split(",")
              .map((s) => s.trim())
              .filter((s) => s.length > 0)
          : [];

        return (
          <div
            key={p.id}
            className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/30 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Header: Icon, Order & Action Buttons */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-xs ${getIconColorClasses(
                      idx
                    )}`}
                  >
                    {renderPillarOrStepIcon(p.iconName, "w-5 h-5")}
                  </div>
                  <div>
                    <span className="font-geist text-xs text-zinc-400 font-semibold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60">
                      {sDict.posBadge.replace("{order}", p.order.toString())}
                    </span>
                    <span className="ml-2 text-[11px] font-sans text-zinc-500">
                      {sDict.iconLabel.replace("{icon}", p.iconName || "Cpu")}
                    </span>
                  </div>
                </div>

                {/* Quick Action Toolbar */}
                <div className="flex items-center gap-1">
                  <Tooltip content={sDict.previewTooltip} side="top">
                    <Link href={`/admin/pillars-process/pillars/${p.id}`} prefetch={true}>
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
                    <Link href={`/admin/pillars-process/pillars/${p.id}/edit`} prefetch={true}>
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
                    ariaLabel={sDict.colActions || "Aksi Pilar"}
                    items={[
                      {
                        label: sDict.duplicateTooltip,
                        icon: <Copy className="w-4 h-4" />,
                        onClick: () => onDuplicate(p),
                        disabled: isPending,
                      },
                      { separator: true },
                      {
                        label: sDict.deleteTooltip,
                        icon: <Trash2 className="w-4 h-4" />,
                        variant: "danger" as const,
                        onClick: () => onDelete(p),
                        disabled: isPending,
                      },
                    ]}
                  />
                </div>
              </div>

              {/* Title & Description */}
              <Link
                href={`/admin/pillars-process/pillars/${p.id}`}
                prefetch={true}
                className="font-geist text-base font-bold text-zinc-900 dark:text-white mb-2 block cursor-pointer hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
              >
                {p.title}
              </Link>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans mb-4 line-clamp-3">
                {p.description}
              </p>
            </div>

            {/* Specifications Chips */}
            <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-end justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-[11px] font-geist text-zinc-400 mb-2">
                  <span>{sDict.keySpecsHeading.replace("{count}", specsList.length.toString())}</span>
                </div>
                {specsList.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {specsList.map((spec, sIdx) => (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-sans bg-zinc-100 dark:bg-[#202025] text-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5"
                      >
                        <CheckCircle2 className="w-3 h-3 text-[#800020] dark:text-[#ffb2b6] shrink-0" />
                        <span>{spec}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-[11px] text-zinc-400 italic">
                    {sDict.noSpecsRegistered}
                  </span>
                )}
              </div>

              {onSelectRow && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-700/60 flex items-center self-end shrink-0 py-1"
                  title={`Pilih ${p.title}`}
                >
                  <AdminTableCheckbox
                    checked={selectedIds.includes(p.id)}
                    onChange={(checked) => onSelectRow(p.id, checked)}
                    ariaLabel={`Pilih pilar ${p.title}`}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

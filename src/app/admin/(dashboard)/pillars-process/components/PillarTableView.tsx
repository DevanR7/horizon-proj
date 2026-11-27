import React, { useState } from "react";
import Link from "next/link";
import { Edit2, Trash2, Copy, Eye, CheckCircle2, GripVertical } from "lucide-react";
import { Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { PillarItem } from "../types";
import { renderPillarOrStepIcon } from "./iconMap";

interface PillarTableViewProps {
  pillars: PillarItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onEdit: (item: PillarItem) => void;
  onDelete: (item: PillarItem) => void;
  onPreview: (item: PillarItem) => void;
  onDuplicate: (item: PillarItem) => void;
  onReorder?: (fromId: number, toId: number) => void;
  isPending: boolean;
}

export function PillarTableView({
  pillars,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  onReorder,
  isPending,
}: PillarTableViewProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  const isAllSelected =
    pillars.length > 0 && pillars.every((p) => selectedIds.includes(p.id));
  const isSomeSelected =
    pillars.some((p) => selectedIds.includes(p.id)) && !isAllSelected;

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
            <th className="py-3 px-4 font-semibold min-w-[180px]">{sDict.colTitle}</th>
            <th className="py-3 px-4 font-semibold hidden md:table-cell min-w-[200px]">{sDict.colDescription}</th>
            <th className="py-3 px-4 font-semibold hidden lg:table-cell min-w-[150px]">{sDict.colSpecs}</th>
            <th className="py-3 px-4 font-semibold text-right w-24 shrink-0">{sDict.colActions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60 font-sans">
          {pillars.map((p) => {
            const specsList = p.specs
              ? p.specs
                  .split(",")
                  .map((s) => s.trim())
                  .filter((s) => s.length > 0)
              : [];
            const isDragging = draggedId === p.id;
            const isOver = dragOverId === p.id;

            return (
              <tr
                key={p.id}
                onDragOver={(e) => handleDragOver(e, p.id)}
                onDrop={(e) => handleDrop(e, p.id)}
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
                        checked={selectedIds.includes(p.id)}
                        onChange={(checked) => onSelectRow(p.id, checked)}
                        ariaLabel={`Pilih pilar ${p.title}`}
                      />
                    </div>
                  </td>
                )}

                {/* 0. Drag Handle */}
                {onReorder && (
                  <td className="py-3 px-3 text-center w-10">
                    <Tooltip content={sDict.dragHandleTooltip} side="top">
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
                {/* Order Badge */}
                <td className="py-3.5 px-4 text-center font-geist font-bold text-zinc-400 hidden sm:table-cell">
                  <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 text-xs">
                    #{p.order}
                  </span>
                </td>

                {/* Icon & Title */}
                <td className="py-3.5 px-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 mt-0.5">
                      {renderPillarOrStepIcon(p.iconName, "w-4 h-4")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Link
                          href={`/admin/pillars-process/pillars/${p.id}`}
                          prefetch={true}
                          className="font-bold text-zinc-900 dark:text-white cursor-pointer hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
                        >
                          {p.title}
                        </Link>
                        <span className="sm:hidden text-[10px] font-geist font-bold text-zinc-400">
                          #{p.order}
                        </span>
                      </div>
                      <div className="text-[10px] font-sans text-zinc-400">
                        {sDict.iconLabel} {p.iconName || "Cpu"}
                      </div>
                      <p className="line-clamp-2 text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 md:hidden">
                        {p.description}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Description */}
                <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300 hidden md:table-cell">
                  <p className="line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </td>

                {/* Specs */}
                <td className="py-3.5 px-4 hidden lg:table-cell">
                  <div className="flex flex-wrap items-center gap-1">
                    {specsList.slice(0, 2).map((s, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center shrink-0 whitespace-nowrap gap-1 text-[10px] font-sans px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700/60"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5 text-[#800020] dark:text-[#ffb2b6]" />
                        {s}
                      </span>
                    ))}
                    {specsList.length > 2 && (
                      <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist text-[#800020] dark:text-[#ffb2b6] font-semibold px-1">
                        +{specsList.length - 2} {language === "id" ? "lagi" : "more"}
                      </span>
                    )}
                  </div>
                </td>

                {/* Actions */}
                <td className="py-3.5 px-4 text-right shrink-0 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1">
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

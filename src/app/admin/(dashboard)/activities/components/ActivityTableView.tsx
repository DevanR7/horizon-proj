"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Users2,
  Calendar,
  BookOpen,
  HeartHandshake,
  Trophy,
  Layers,
  Building2,
  ExternalLink,
  FileText,
  Star,
  Edit2,
  Trash2,
  CopyCheck,
  Eye,
  Plus,
  GripVertical,
} from "lucide-react";
import { Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { ActivityItem, getActivityTypeLabels } from "../types";
import { getTypeConfig } from "./ActivityTimelineView";
import { formatActivityDateCompact } from "../utils";

export interface ActivityTableViewProps {
  activities: ActivityItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onPreview: (activity: ActivityItem) => void;
  onEdit: (activity: ActivityItem) => void;
  onDuplicate: (activity: ActivityItem) => void;
  onDelete: (activity: ActivityItem) => void;
  onToggleCurrent: (activity: ActivityItem) => void;
  onToggleFeatured: (activity: ActivityItem) => void;
  onAddWithCategory?: (category: string) => void;
  onReorder?: (fromId: number, toId: number) => void;
  integrated?: boolean;
}

const TYPE_ORDER = [
  "ORGANIZATION",
  "CAMPUS_EVENT",
  "ACADEMIC",
  "VOLUNTEER",
  "COMPETITION",
  "OTHER",
];

export function ActivityTableView({
  activities,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onPreview,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleCurrent,
  onToggleFeatured,
  onAddWithCategory,
  onReorder,
  integrated = false,
}: ActivityTableViewProps) {
  const { t } = useLanguage();
  const typeConfig = useMemo(() => getTypeConfig(t), [t]);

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

  // Group activities by classification
  const groupedActivities = useMemo(() => {
    const groups: Record<string, ActivityItem[]> = {};
    for (const act of activities) {
      const typeKey = act.type || "OTHER";
      if (!groups[typeKey]) groups[typeKey] = [];
      groups[typeKey].push(act);
    }

    return TYPE_ORDER.filter((type) => groups[type]?.length).map((type) => {
      const config = typeConfig[type] || typeConfig.OTHER;
      return {
        type,
        items: groups[type],
        meta: config,
        icon: config.icon,
      };
    });
  }, [activities, typeConfig]);

  if (integrated) {
    return (
      <div className="w-full table-scrollbar overflow-x-auto">
        <ActivityTablePure
          items={activities}
          selectedIds={selectedIds}
          onSelectRow={onSelectRow}
          onSelectAll={onSelectAll}
          onPreview={onPreview}
          onEdit={onEdit}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onToggleCurrent={onToggleCurrent}
          onToggleFeatured={onToggleFeatured}
          onReorder={onReorder}
          draggedId={draggedId}
          dragOverId={dragOverId}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onDragEnd={handleDragEnd}
        />
      </div>
    );
  }

  if (groupedActivities.length <= 1) {
    return (
      <div className="w-full table-scrollbar overflow-x-auto rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs">
        <ActivityTablePure
          items={activities}
          selectedIds={selectedIds}
          onSelectRow={onSelectRow}
          onSelectAll={onSelectAll}
          onPreview={onPreview}
          onEdit={onEdit}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onToggleCurrent={onToggleCurrent}
          onToggleFeatured={onToggleFeatured}
          onReorder={onReorder}
          draggedId={draggedId}
          dragOverId={dragOverId}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onDragEnd={handleDragEnd}
        />
      </div>
    );
  }

  // Multiple groups: render each classification with distinct section table
  return (
    <div className="flex flex-col gap-8">
      {groupedActivities.map((group) => {
        const IconComp = group.icon;
        return (
          <section key={group.type} className="flex flex-col gap-3">
            {/* Classification Section Header */}
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-[#27272a]">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center border shadow-2xs ${group.meta.badgeBg}`}
                >
                  <IconComp className={`w-3.5 h-3.5 ${group.meta.color}`} />
                </div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                    {group.meta.label}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                    {group.items.length}
                  </span>
                </div>
              </div>

              {onAddWithCategory && (
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => onAddWithCategory(group.type)}
                  leftIcon={<Plus className="w-3 h-3" />}
                >
                  {t.admin.activities.addInCategory.replace("{category}", group.meta.label.split(" ")[0])}
                </Button>
              )}
            </div>

            {/* Table */}
            <div className="w-full table-scrollbar overflow-x-auto rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs">
              <ActivityTablePure
                items={group.items}
                selectedIds={selectedIds}
                onSelectRow={onSelectRow}
                onSelectAll={onSelectAll}
                onPreview={onPreview}
                onEdit={onEdit}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
                onToggleCurrent={onToggleCurrent}
                onToggleFeatured={onToggleFeatured}
                onReorder={onReorder}
                draggedId={draggedId}
                dragOverId={dragOverId}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onDragEnd={handleDragEnd}
              />
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ActivityTablePure({
  items,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onPreview,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleCurrent,
  onToggleFeatured,
  onReorder,
  draggedId,
  dragOverId,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: {
  items: ActivityItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onPreview: (activity: ActivityItem) => void;
  onEdit: (activity: ActivityItem) => void;
  onDuplicate: (activity: ActivityItem) => void;
  onDelete: (activity: ActivityItem) => void;
  onToggleCurrent: (activity: ActivityItem) => void;
  onToggleFeatured: (activity: ActivityItem) => void;
  onReorder?: (fromId: number, toId: number) => void;
  draggedId?: number | null;
  dragOverId?: number | null;
  onDragStart?: (e: React.DragEvent, id: number) => void;
  onDragOver?: (e: React.DragEvent, id: number) => void;
  onDrop?: (e: React.DragEvent, id: number) => void;
  onDragEnd?: () => void;
}) {
  const { t, language } = useLanguage();
  const typeLabels = useMemo(() => getActivityTypeLabels(t), [t]);

  const isAllSelected =
    items.length > 0 && items.every((i) => selectedIds.includes(i.id));
  const isSomeSelected =
    !isAllSelected && items.some((i) => selectedIds.includes(i.id));

  return (
    <table className="w-full text-left border-collapse text-xs min-w-[800px]">
      <thead>
        <tr className="border-b border-zinc-200 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#131316] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[10px] whitespace-nowrap">
          {onSelectRow && (
            <th className="py-3 px-3 w-10 text-center shrink-0">
              <AdminTableCheckbox
                checked={isAllSelected}
                indeterminate={isSomeSelected}
                onChange={onSelectAll}
                ariaLabel={t.admin.activities.selectAllOnPage || "Pilih semua di halaman ini"}
              />
            </th>
          )}
          {onReorder && <th className="py-3 px-3 w-10 text-center shrink-0">{t.admin.activities.colOrder}</th>}
          <th className="py-3 px-4 min-w-[200px]">{t.admin.activities.colTitleOrg}</th>
          <th className="py-3 px-4 hidden md:table-cell min-w-[130px]">{t.admin.activities.colCategory}</th>
          <th className="py-3 px-4 hidden sm:table-cell min-w-[140px]">{t.admin.activities.colPeriod}</th>
          <th className="py-3 px-4 hidden lg:table-cell min-w-[110px]">{t.admin.activities.colAttachment}</th>
          <th className="py-3 px-4 text-center w-24">{t.admin.activities.colStatus}</th>
          <th className="py-3 px-4 text-center hidden sm:table-cell w-16">{t.admin.activities.colFeatured}</th>
          <th className="py-3 px-4 text-right w-24 shrink-0">{t.admin.activities.colActions}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-100 dark:divide-[#242428]">
        {items.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          const typeMeta =
            typeLabels[item.type] || typeLabels.OTHER;

          let startDateStr = "-";
          let endDateStr = item.isCurrent ? t.admin.activities.present : t.admin.activities.completed;
          try {
            startDateStr = formatActivityDateCompact(item.startDate, language);
            if (!item.isCurrent && item.endDate) {
              endDateStr = formatActivityDateCompact(item.endDate, language);
            }
          } catch {
            startDateStr = "-";
          }

          const isDragging = draggedId === item.id;
          const isOver = dragOverId === item.id;

          return (
            <tr
              key={item.id}
              onDragOver={(e) => onDragOver?.(e, item.id)}
              onDrop={(e) => onDrop?.(e, item.id)}
              className={`transition-all ${
                isSelected ? "bg-purple-500/5 dark:bg-[#800020]/10" : ""
              } ${
                isDragging ? "opacity-35 bg-purple-500/10 scale-[0.99]" : ""
              } ${
                isOver && !isDragging
                  ? "border-t-2 border-purple-500 bg-purple-500/5 dark:bg-purple-500/10"
                  : "hover:bg-zinc-50 dark:hover:bg-[#1f1f23]"
              }`}
            >
              {/* Selection Checkbox */}
              {onSelectRow && (
                <td className="py-3 px-3 text-center w-10 shrink-0">
                  <AdminTableCheckbox
                    checked={isSelected}
                    onChange={(checked) => onSelectRow(item.id, checked)}
                    ariaLabel={`Pilih kegiatan ${item.title}`}
                  />
                </td>
              )}
              {/* Drag Handle */}
              {onReorder && (
                <td className="py-3 px-2 text-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                  <Tooltip content={t.admin.activities.dragTooltip} side="right">
                    <div
                      draggable={Boolean(onReorder)}
                      onDragStart={(e) => onDragStart?.(e, item.id)}
                      onDragEnd={onDragEnd}
                      className="flex items-center justify-center p-1 rounded-md hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 cursor-grab active:cursor-grabbing transition-transform active:scale-95"
                    >
                      <GripVertical className="w-4 h-4" />
                    </div>
                  </Tooltip>
                </td>
              )}

              {/* Title & Organization */}
              <td className="py-3 px-4">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-[#25252a] flex items-center justify-center shrink-0">
                    <Users2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/admin/activities/${item.id}`}
                        prefetch={true}
                        className="font-bold text-zinc-900 dark:text-white hover:text-[#800020] dark:hover:text-[#ffb2b6] cursor-pointer transition-colors truncate max-w-[200px] sm:max-w-xs"
                      >
                        {item.title}
                      </Link>
                      {/* Mobile Category Badge (< md) */}
                      <span
                        className={`md:hidden inline-flex items-center shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wider ${typeMeta.badgeBg} ${typeMeta.color}`}
                      >
                        {typeMeta.label}
                      </span>
                    </div>

                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {item.organization} {item.role ? `• ${item.role}` : ""}
                    </p>

                    {/* Mobile Period Line (< sm) */}
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] sm:hidden text-zinc-500 dark:text-zinc-400">
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                        {startDateStr} - {endDateStr}
                      </span>
                    </div>

                    {/* Mobile Attachment Line (< lg) */}
                    {item.attachmentUrl && (
                      <div className="lg:hidden mt-1 flex items-center gap-1">
                        <a
                          href={item.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] text-zinc-500 hover:text-purple-600 dark:text-zinc-400 dark:hover:text-purple-400 underline whitespace-nowrap"
                        >
                          <FileText className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{item.attachmentName || t.admin.activities.colAttachment}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </td>

              {/* Category (Hidden < md) */}
              <td className="py-3 px-4 hidden md:table-cell whitespace-nowrap">
                <span
                  className={`inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider ${typeMeta.badgeBg} ${typeMeta.color}`}
                >
                  {typeMeta.label}
                </span>
              </td>

              {/* Period (Hidden < sm) */}
              <td className="py-3 px-4 hidden sm:table-cell whitespace-nowrap">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-geist text-[11px]">
                  {startDateStr} - {endDateStr}
                </span>
              </td>

              {/* Attachment (Hidden < lg) */}
              <td className="py-3 px-4 hidden lg:table-cell whitespace-nowrap">
                <div className="flex items-center gap-2">
                  {item.attachmentUrl && (
                    <Tooltip content={t.admin.activities.openProofTooltip} side="top">
                      <a
                        href={item.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded-md text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30"
                        aria-label={t.admin.activities.openProofTooltip}
                      >
                        <FileText className="w-4 h-4" />
                      </a>
                    </Tooltip>
                  )}
                  {item.linkUrl && (
                    <Tooltip content={t.admin.activities.openDocLinkTooltip} side="top">
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded-md text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30"
                        aria-label={t.admin.activities.openDocLinkTooltip}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Tooltip>
                  )}
                  {!item.attachmentUrl && !item.linkUrl && (
                    <span className="text-zinc-400">-</span>
                  )}
                </div>
              </td>

              {/* Status Toggle */}
              <td className="py-3 px-4 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onToggleCurrent(item)}
                  className={`inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                    item.isCurrent
                      ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40"
                      : "bg-zinc-100 dark:bg-[#25252a] text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800"
                  }`}
                >
                  {item.isCurrent ? t.admin.activities.activeStatus : t.admin.activities.completed}
                </button>
              </td>

              {/* Featured (Hidden < sm) */}
              <td className="py-3 px-4 text-center hidden sm:table-cell whitespace-nowrap">
                <Tooltip
                  content={
                    item.isFeatured
                      ? t.admin.activities.removeFromFeatured
                      : t.admin.activities.addToFeatured
                  }
                  side="top"
                >
                  <button
                    type="button"
                    onClick={() => onToggleFeatured(item)}
                    aria-label={
                      item.isFeatured
                        ? t.admin.activities.removeFromFeatured
                        : t.admin.activities.addToFeatured
                    }
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer inline-flex ${
                      item.isFeatured
                        ? "text-amber-500 bg-amber-50 dark:bg-amber-950/30"
                        : "text-zinc-300 hover:text-amber-500 dark:text-zinc-600"
                    }`}
                  >
                    <Star className={`w-4 h-4 ${item.isFeatured ? "fill-amber-500" : ""}`} />
                  </button>
                </Tooltip>
              </td>

              {/* Actions */}
              <td className="py-3 px-4 text-right whitespace-nowrap">
                <div className="flex items-center justify-end gap-1">
                  <Tooltip content={t.admin.activities.viewDetailTooltip} side="top">
                    <button
                      type="button"
                      onClick={() => onPreview(item)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#25252a] transition-colors cursor-pointer"
                      aria-label={t.admin.activities.viewDetailTooltip}
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                  <Tooltip content={t.admin.activities.editTooltip} side="top">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#25252a] transition-colors cursor-pointer"
                      aria-label={t.admin.activities.editTooltip}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>

                  <AdminActionMenu
                    mode="dots"
                    size="xs"
                    variant="ghost"
                    align="end"
                    ariaLabel={t.admin.activities.colActions || "Aksi Aktivitas"}
                    items={[
                      {
                        label: t.admin.activities.duplicateTooltip,
                        icon: <CopyCheck className="w-4 h-4" />,
                        onClick: () => onDuplicate(item),
                      },
                      {
                        label: item.isCurrent
                          ? t.admin.activities.markCompleted
                          : t.admin.activities.markActive,
                        icon: <Calendar className="w-4 h-4" />,
                        onClick: () => onToggleCurrent(item),
                      },
                      {
                        label: item.isFeatured
                          ? t.admin.activities.removeFromFeatured
                          : t.admin.activities.addToFeatured,
                        icon: <Star className="w-4 h-4" />,
                        onClick: () => onToggleFeatured(item),
                      },
                      ...(item.attachmentUrl
                        ? [
                            {
                              label: t.admin.activities.openProofTooltip,
                              icon: <FileText className="w-4 h-4" />,
                              href: item.attachmentUrl,
                              external: true,
                            },
                          ]
                        : []),
                      ...(item.linkUrl
                        ? [
                            {
                              label: t.admin.activities.openDocLinkTooltip,
                              icon: <ExternalLink className="w-4 h-4" />,
                              href: item.linkUrl,
                              external: true,
                            },
                          ]
                        : []),
                      { separator: true },
                      {
                        label: t.admin.activities.deleteTooltip,
                        icon: <Trash2 className="w-4 h-4" />,
                        variant: "danger" as const,
                        onClick: () => onDelete(item),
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
  );
}

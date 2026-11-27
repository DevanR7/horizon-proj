"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Calendar,
  MapPin,
  Clock,
  Eye,
  Copy,
  Edit2,
  Trash2,
  GripVertical,
} from "lucide-react";
import { Badge, Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { calculateDuration, formatExperienceDate } from "../utils";
import { useLanguage } from "@/context/LanguageContext";

interface ExperienceItem {
  id: number;
  type: "WORK" | "EDUCATION" | "ORGANIZATION";
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE" | null;
  position: string;
  institution: string;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  description: string | null;
  order?: number;
}

interface ExperienceTableViewProps {
  experiences: ExperienceItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onEdit: (exp: ExperienceItem) => void;
  onDelete: (exp: ExperienceItem) => void;
  onPreview: (exp: ExperienceItem) => void;
  onDuplicate: (exp: ExperienceItem) => void;
  onToggleCurrent: (exp: ExperienceItem) => void;
  onReorder?: (fromId: number, toId: number) => void;
  isPending: boolean;
}

export function ExperienceTableView({
  experiences,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  onToggleCurrent,
  onReorder,
  isPending,
}: ExperienceTableViewProps) {
  const { t, language } = useLanguage();
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  const isAllSelected =
    experiences.length > 0 && experiences.every((item) => selectedIds.includes(item.id));
  const isSomeSelected =
    experiences.some((item) => selectedIds.includes(item.id)) && !isAllSelected;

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
  const getTypeBadge = (item: ExperienceItem) => {
    switch (item.type) {
      case "EDUCATION":
        return (
          <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            EDUCATION
          </span>
        );
      case "ORGANIZATION":
        return (
          <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            ORGANIZATION
          </span>
        );
      default:
        if (item.employmentType === "INTERNSHIP") {
          return (
            <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              MAGANG / PKL
            </span>
          );
        }
        if (item.employmentType === "CONTRACT") {
          return (
            <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] border border-[#800020]/20">
              CONTRACT
            </span>
          );
        }
        if (item.employmentType === "FREELANCE") {
          return (
            <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              FREELANCE
            </span>
          );
        }
        if (item.employmentType === "PART_TIME") {
          return (
            <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              PART-TIME
            </span>
          );
        }
        return (
          <span className="inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            FULL-TIME
          </span>
        );
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "EDUCATION":
        return <GraduationCap className="w-4 h-4 text-sky-400" />;
      case "ORGANIZATION":
        return <Users className="w-4 h-4 text-amber-400" />;
      default:
        return <BriefcaseBusiness className="w-4 h-4 text-rose-400" />;
    }
  };

  return (
    <div className="w-full overflow-x-auto table-scrollbar">
      <table className="w-full text-left text-xs min-w-[800px]">
        <thead>
          <tr className="bg-zinc-50/80 dark:bg-[#121215] border-b border-zinc-200 dark:border-[#27272a] font-sans font-semibold text-[11px] text-zinc-500 dark:text-[#71717a] uppercase tracking-wider whitespace-nowrap">
            {onSelectAll && (
              <th className="py-3.5 px-3 w-10 text-center shrink-0">
                <AdminTableCheckbox
                  checked={isAllSelected}
                  indeterminate={isSomeSelected}
                  onChange={onSelectAll}
                  ariaLabel={t.admin.experience.selectAllOnPage || "Pilih semua di halaman ini"}
                />
              </th>
            )}
            {onReorder && <th className="py-3.5 px-3 w-10 text-center shrink-0">{t.admin.experience.colOrder}</th>}
            <th className="py-3.5 px-4 min-w-[200px]">{t.admin.experience.colRoleCompany}</th>
            <th className="py-3.5 px-4 hidden sm:table-cell w-32">{t.admin.experience.colType}</th>
            <th className="py-3.5 px-4 hidden md:table-cell w-48">{t.admin.experience.colPeriodDuration}</th>
            <th className="py-3.5 px-4 hidden lg:table-cell w-56">{t.admin.experience.colLocation}</th>
            <th className="py-3.5 px-3 text-center w-28">{t.admin.experience.colStatus}</th>
            <th className="py-3.5 px-4 text-right w-36 shrink-0">{t.admin.experience.colActions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]/60">
          {experiences.map((item, index) => {
            const isSelected = selectedIds.includes(item.id);
            const startFormatted = formatExperienceDate(item.startDate, language);
            const endFormatted = item.isCurrent
              ? t.admin.experience.present
              : formatExperienceDate(item.endDate, language);
            const duration = calculateDuration(
              item.startDate,
              item.endDate,
              item.isCurrent,
              language
            );

            const isDragging = draggedId === item.id;
            const isOver = dragOverId === item.id;

            return (
              <tr
                key={item.id}
                onDragOver={(e) => handleDragOver(e, item.id)}
                onDrop={(e) => handleDrop(e, item.id)}
                className={`transition-all group ${
                  isSelected
                    ? "bg-[#800020]/5 dark:bg-[#800020]/15"
                    : "hover:bg-zinc-50/80 dark:hover:bg-[#1f1f24]/50"
                } ${
                  isDragging ? "opacity-35 bg-[#800020]/10 scale-[0.99]" : ""
                } ${
                  isOver && !isDragging
                    ? "border-t-2 border-[#800020] bg-[#800020]/5 dark:bg-[#800020]/10"
                    : ""
                }`}
              >
                {/* Selection Checkbox */}
                {onSelectRow && (
                  <td className="py-3.5 px-3 text-center w-10 shrink-0">
                    <AdminTableCheckbox
                      checked={isSelected}
                      onChange={(checked) => onSelectRow(item.id, checked)}
                      ariaLabel={`Pilih riwayat ${item.position} di ${item.institution}`}
                    />
                  </td>
                )}
                {/* 0. Drag Handle */}
                {onReorder && (
                  <td className="py-3.5 px-2 text-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                    <Tooltip content={t.admin.experience.dragTooltip} side="right">
                      <div
                        draggable={Boolean(onReorder)}
                        onDragStart={(e) => handleDragStart(e, item.id)}
                        onDragEnd={handleDragEnd}
                        className="flex items-center justify-center p-1 rounded-md hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 cursor-grab active:cursor-grabbing transition-transform active:scale-95"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>
                    </Tooltip>
                  </td>
                )}

                {/* 1. Position & Institution */}
                <td className="py-3.5 px-4">
                  <div className="flex items-start gap-2.5 sm:gap-3">
                    <div className="p-2 rounded-xl bg-zinc-100 dark:bg-[#202025] border border-zinc-200/80 dark:border-white/5 shrink-0 mt-0.5">
                      {getTypeIcon(item.type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/admin/experience/${item.id}`}
                          prefetch={true}
                          className="font-bold text-zinc-900 dark:text-white text-xs sm:text-sm hover:text-[#800020] dark:hover:text-[#ffb2b6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020] rounded-sm cursor-pointer transition-colors truncate max-w-[200px] sm:max-w-xs block"
                        >
                          {item.position}
                        </Link>
                        {/* Mobile Type Badge (< sm) */}
                        <span className="sm:hidden">
                          {getTypeBadge(item)}
                        </span>
                      </div>

                      <div className="text-xs text-[#800020] dark:text-[#ffb2b6] font-medium mt-0.5 truncate max-w-[240px]">
                        {item.institution}
                      </div>

                      {/* Mobile & Tablet Meta Line (< md: Periode & Duration, < lg: Location) */}
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 lg:hidden">
                        <span className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300 md:hidden">
                          <Calendar className="w-3 h-3 text-[#800020] dark:text-[#ffb2b6]" />
                          {startFormatted} - {endFormatted}
                        </span>
                        {duration && (
                          <span className="text-[10px] text-zinc-400 font-sans md:hidden">
                            ({duration})
                          </span>
                        )}
                        {item.location && (
                          <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400 max-w-[200px]">
                            <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
                            <span className="truncate block min-w-0">{item.location}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* 2. Type */}
                <td className="py-3.5 px-4 whitespace-nowrap hidden sm:table-cell w-28">
                  {getTypeBadge(item)}
                </td>

                {/* 3. Period & Duration */}
                <td className="py-3.5 px-4 whitespace-nowrap hidden md:table-cell w-48">
                  <div className="flex flex-col gap-1 text-[11px]">
                    <span className="flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
                      <Calendar className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
                      {startFormatted} - {endFormatted}
                    </span>
                    {duration && (
                      <span className="text-[10px] font-sans text-zinc-400">
                        {duration}
                      </span>
                    )}
                  </div>
                </td>

                {/* 4. Location (Desktop >= lg, truncated with Tooltip) */}
                <td className="py-3.5 px-4 hidden lg:table-cell w-56 max-w-[220px]">
                  {item.location ? (
                    <Tooltip content={item.location} side="top" className="max-w-full justify-start">
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-300 max-w-[200px] cursor-help">
                        <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="truncate block min-w-0 text-left">
                          {item.location}
                        </span>
                      </div>
                    </Tooltip>
                  ) : (
                    <span className="text-zinc-400 italic text-[11px]">-</span>
                  )}
                </td>

                {/* 5. Status Interactive Pill */}
                <td className="py-3.5 px-3 text-center whitespace-nowrap w-28">
                  <Tooltip
                    content={t.admin.experience.activeToggleTooltip}
                    side="top"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleCurrent(item)}
                      disabled={isPending}
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        item.isCurrent
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 border border-transparent"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.isCurrent ? "bg-emerald-500" : "bg-zinc-400"
                        }`}
                      />
                      {item.isCurrent ? t.admin.experience.activeStatus : t.admin.experience.completedStatus}
                    </button>
                  </Tooltip>
                </td>

                {/* 6. Actions */}
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <Tooltip content={t.admin.experience.viewDetailTooltip} side="top">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => onPreview(item)}
                        className="p-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </Tooltip>

                    <Tooltip content={t.admin.experience.editTooltip} side="top">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => onEdit(item)}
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
                      ariaLabel={t.admin.experience.colActions || "Aksi Pengalaman"}
                      items={[
                        {
                          label: t.admin.experience.duplicateTooltip,
                          icon: <Copy className="w-4 h-4" />,
                          onClick: () => onDuplicate(item),
                          disabled: isPending,
                        },
                        {
                          label: item.isCurrent
                            ? (language === "en" ? "Set as Completed" : "Tandai Selesai")
                            : (language === "en" ? "Set as Active" : "Tandai Masih Aktif"),
                          icon: <Calendar className="w-4 h-4" />,
                          onClick: () => onToggleCurrent(item),
                          disabled: isPending,
                        },
                        { separator: true },
                        {
                          label: t.admin.experience.deleteTooltip,
                          icon: <Trash2 className="w-4 h-4" />,
                          variant: "danger" as const,
                          onClick: () => onDelete(item),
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

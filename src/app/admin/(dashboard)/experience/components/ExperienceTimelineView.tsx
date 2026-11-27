"use client";

import { sanitizeHtml } from "@/lib/sanitize";
import React, { useMemo } from "react";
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
} from "lucide-react";
import {
  Button,
  Tooltip,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineDot,
  TimelineConnector,
  TimelineContent,
} from "@/components/ui";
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
}

interface ExperienceTimelineViewProps {
  experiences: ExperienceItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onEdit: (exp: ExperienceItem) => void;
  onDelete: (exp: ExperienceItem) => void;
  onPreview: (exp: ExperienceItem) => void;
  onDuplicate: (exp: ExperienceItem) => void;
  onToggleCurrent: (exp: ExperienceItem) => void;
  isPending: boolean;
}

// Group configuration per type
const TYPE_CONFIG = {
  WORK: {
    icon: BriefcaseBusiness,
    badgeClass:
      "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    badgeText: "WORK",
    iconClass: "text-rose-400",
    sectionBorderClass: "border-rose-500/30",
    sectionBgClass: "bg-rose-500/5",
    sectionIconBg: "bg-rose-500/10",
    connectorGradient:
      "bg-gradient-to-b from-rose-500/50 via-rose-400/20 to-zinc-200 dark:to-[#27272a]/40",
  },
  EDUCATION: {
    icon: GraduationCap,
    badgeClass:
      "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
    badgeText: "EDUCATION",
    iconClass: "text-sky-400",
    sectionBorderClass: "border-sky-500/30",
    sectionBgClass: "bg-sky-500/5",
    sectionIconBg: "bg-sky-500/10",
    connectorGradient:
      "bg-gradient-to-b from-sky-500/50 via-sky-400/20 to-zinc-200 dark:to-[#27272a]/40",
  },
  ORGANIZATION: {
    icon: Users,
    badgeClass:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    badgeText: "ORGANIZATION",
    iconClass: "text-amber-400",
    sectionBorderClass: "border-amber-500/30",
    sectionBgClass: "bg-amber-500/5",
    sectionIconBg: "bg-amber-500/10",
    connectorGradient:
      "bg-gradient-to-b from-amber-500/50 via-amber-400/20 to-zinc-200 dark:to-[#27272a]/40",
  },
} as const;

const TYPE_ORDER: Array<"WORK" | "EDUCATION" | "ORGANIZATION"> = [
  "WORK",
  "EDUCATION",
  "ORGANIZATION",
];

export function ExperienceTimelineView({
  experiences,
  selectedIds = [],
  onSelectRow,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  onToggleCurrent,
  isPending,
}: ExperienceTimelineViewProps) {
  const { t, language } = useLanguage();

  const getSectionLabel = (type: "WORK" | "EDUCATION" | "ORGANIZATION") => {
    switch (type) {
      case "WORK":
        return t.admin.experience.workSectionTitle;
      case "EDUCATION":
        return t.admin.experience.educationSectionTitle;
      case "ORGANIZATION":
        return t.admin.experience.organizationSectionTitle;
    }
  };

  // Group experiences by type, preserving original order within each group
  const groupedExperiences = useMemo(() => {
    const groups: Record<string, ExperienceItem[]> = {};
    for (const exp of experiences) {
      if (!groups[exp.type]) groups[exp.type] = [];
      groups[exp.type].push(exp);
    }
    // Return in consistent order: WORK > EDUCATION > ORGANIZATION
    return TYPE_ORDER.filter((type) => groups[type]?.length).map((type) => ({
      type,
      items: groups[type],
      config: TYPE_CONFIG[type],
      label: getSectionLabel(type),
    }));
  }, [experiences, t]);

  // If all items are the same type, render a simple flat timeline (no section headers)
  if (groupedExperiences.length <= 1) {
    return (
      <Timeline size="md" className="py-2">
        {experiences.map((item, index) => (
          <ExperienceTimelineCard
            key={item.id}
            item={item}
            isSelected={selectedIds.includes(item.id)}
            onSelectRow={onSelectRow}
            isLast={index === experiences.length - 1}
            onEdit={onEdit}
            onDelete={onDelete}
            onPreview={onPreview}
            onDuplicate={onDuplicate}
            onToggleCurrent={onToggleCurrent}
            isPending={isPending}
          />
        ))}
      </Timeline>
    );
  }

  // Multiple groups: render each group as a separate section with its own timeline
  return (
    <div className="flex flex-col gap-10">
      {groupedExperiences.map((group) => {
        const IconComp = group.config.icon;
        return (
          <section key={group.type} className="flex flex-col gap-4">
            {/* Section Header */}
            <div className="flex items-center gap-3 px-1">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${group.config.sectionIconBg}`}
              >
                <IconComp className={`w-4 h-4 ${group.config.iconClass}`} />
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 truncate">
                  {group.label}
                </h2>
                <span className="text-[10px] font-geist font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200/60 dark:border-white/5 tabular-nums">
                  {group.items.length}
                </span>
              </div>
              <div className="flex-1 h-px bg-zinc-200/80 dark:bg-[#27272a]/80" />
            </div>

            {/* Group Timeline */}
            <Timeline size="md" className="py-1">
              {group.items.map((item, index) => (
                <ExperienceTimelineCard
                  key={item.id}
                  item={item}
                  isSelected={selectedIds.includes(item.id)}
                  onSelectRow={onSelectRow}
                  isLast={index === group.items.length - 1}
                  groupConnectorClass={group.config.connectorGradient}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onPreview={onPreview}
                  onDuplicate={onDuplicate}
                  onToggleCurrent={onToggleCurrent}
                  isPending={isPending}
                />
              ))}
            </Timeline>
          </section>
        );
      })}
    </div>
  );
}

// ─── Individual Timeline Card ───────────────────────────────────────

interface ExperienceTimelineCardProps {
  item: ExperienceItem;
  isSelected?: boolean;
  onSelectRow?: (id: number, selected: boolean) => void;
  isLast: boolean;
  groupConnectorClass?: string;
  onEdit: (exp: ExperienceItem) => void;
  onDelete: (exp: ExperienceItem) => void;
  onPreview: (exp: ExperienceItem) => void;
  onDuplicate: (exp: ExperienceItem) => void;
  onToggleCurrent: (exp: ExperienceItem) => void;
  isPending: boolean;
}

function ExperienceTimelineCard({
  item,
  isSelected = false,
  onSelectRow,
  isLast,
  groupConnectorClass,
  onEdit,
  onDelete,
  onPreview,
  onDuplicate,
  onToggleCurrent,
  isPending,
}: ExperienceTimelineCardProps) {
  const { t, language } = useLanguage();
  const config = TYPE_CONFIG[item.type];
  const IconComp = config.icon;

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

  return (
    <TimelineItem isLast={isLast}>
      {/* Left Stem: Centered Dot + Vertical Connector */}
      <TimelineSeparator>
        <TimelineDot
          variant={item.isCurrent ? "active" : "default"}
          size="md"
          className={
            item.isCurrent
              ? "border-emerald-500 text-emerald-500 shadow-md shadow-emerald-500/20 ring-4 ring-emerald-500/10"
              : undefined
          }
        >
          <IconComp className={`w-4 h-4 ${config.iconClass}`} />
        </TimelineDot>

        {/* Vertical connector line - uses group-specific color */}
        {!isLast && (
          <TimelineConnector
            variant="gradient"
            className={
              item.isCurrent
                ? "bg-gradient-to-b from-emerald-500/60 via-[#800020]/40 to-zinc-200 dark:to-[#27272a]/60"
                : groupConnectorClass || undefined
            }
          />
        )}
      </TimelineSeparator>

      {/* Right Column: Card Content */}
      <TimelineContent className={isLast ? "pt-0 pb-2" : "pt-0 pb-10 sm:pb-12"}>
        <div
          className={`rounded-2xl bg-white dark:bg-[#18181b] p-4 sm:p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 ${
            isSelected
              ? "ring-2 ring-[#800020] dark:ring-[#c29b72] border-transparent shadow-md"
              : "border border-zinc-200/90 dark:border-[#27272a] hover:border-[#800020]/40 dark:hover:border-[#800020]/40"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            {/* Position, Institution, Badges */}
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white leading-snug">
                  <Link
                    href={`/admin/experience/${item.id}`}
                    prefetch={true}
                    className="hover:text-[#800020] dark:hover:text-[#ffb2b6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020] rounded-sm transition-colors cursor-pointer"
                  >
                    {item.position}
                  </Link>
                </h3>
                <span
                  className={`inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md border ${config.badgeClass}`}
                >
                  {config.badgeText}
                </span>

                {item.type === "WORK" && (
                  <span
                    className={`inline-flex items-center shrink-0 whitespace-nowrap text-[10px] font-geist font-semibold px-2 py-0.5 rounded-md border ${
                      item.employmentType === "INTERNSHIP"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                        : item.employmentType === "CONTRACT"
                        ? "bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] border-[#800020]/20"
                        : item.employmentType === "FREELANCE"
                        ? "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20"
                        : item.employmentType === "PART_TIME"
                        ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                        : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                    }`}
                  >
                    {item.employmentType === "INTERNSHIP"
                      ? t.expPage.badgeInternship
                      : item.employmentType === "CONTRACT"
                      ? t.expPage.badgeContract
                      : item.employmentType === "FREELANCE"
                      ? t.expPage.badgeFreelance
                      : item.employmentType === "PART_TIME"
                      ? t.expPage.badgePartTime
                      : t.expPage.badgeFullTime}
                  </span>
                )}

                {/* Interactive 1-Click Status Pill */}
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
                        item.isCurrent
                          ? "bg-emerald-500"
                          : "bg-zinc-400"
                      }`}
                    />
                    {item.isCurrent ? t.admin.experience.activeStatus : t.admin.experience.completedStatus}
                  </button>
                </Tooltip>
              </div>

              {/* Institution */}
              <div className="text-xs sm:text-sm text-[#800020] dark:text-[#ffb2b6] font-semibold">
                {item.institution}
              </div>

              {/* Period, Duration & Location */}
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400 pt-1">
                <span className="flex items-center gap-1 font-sans font-medium text-zinc-700 dark:text-zinc-300">
                  <Calendar className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
                  {startFormatted} - {endFormatted}
                </span>

                {duration && (
                  <span className="flex items-center gap-1 font-sans font-medium px-2 py-0.5 rounded bg-zinc-100 dark:bg-[#202025] text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/5">
                    <Clock className="w-3 h-3" />
                    {duration}
                  </span>
                )}

                {item.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                    {item.location}
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1 self-end sm:self-start shrink-0">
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
          </div>

          {/* Description */}
          {item.description && (
            <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a]/70">
              <div
                className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans line-clamp-4 rich-text-content"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.description) }}
              />
            </div>
          )}

          {/* Bottom-Right Selection Checkbox Pill */}
          {onSelectRow && (
            <div className="flex items-center justify-end pt-1 mt-auto">
              <label
                onClick={(e) => e.stopPropagation()}
                className={`inline-flex items-center gap-2 cursor-pointer text-xs font-medium rounded-lg px-2.5 py-1 select-none transition-all ${
                  isSelected
                    ? "bg-[#800020]/10 dark:bg-[#c29b72]/15 text-[#800020] dark:text-[#ffb2b6] border border-[#800020]/30 dark:border-[#c29b72]/30 shadow-xs"
                    : "bg-zinc-50 dark:bg-[#202025] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 border border-zinc-200/70 dark:border-zinc-700/60"
                }`}
                title={`Pilih ${item.position} di ${item.institution}`}
              >
                <span className="text-[11px] font-sans">
                  {language === "en" ? "Select" : "Pilih"}
                </span>
                <AdminTableCheckbox
                  checked={isSelected}
                  onChange={(checked) => onSelectRow(item.id, checked)}
                  ariaLabel={`Pilih riwayat ${item.position} di ${item.institution}`}
                />
              </label>
            </div>
          )}
        </div>
      </TimelineContent>
    </TimelineItem>
  );
}

"use client";

import React, { useMemo } from "react";
import {
  Users2,
  Calendar,
  BookOpen,
  HeartHandshake,
  Trophy,
  Layers,
  Building2,
  MapPin,
  ExternalLink,
  FileText,
  Star,
  Edit2,
  Trash2,
  CopyCheck,
  Eye,
  Plus,
} from "lucide-react";
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineDot,
  TimelineConnector,
  TimelineContent,
  Button,
  Tooltip,
} from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { Translations } from "@/lib/i18n/types";
import { stripHtml } from "@/lib/utils";
import { ActivityItem, ACTIVITY_TYPE_LABELS } from "../types";
import { formatActivityDateCompact } from "../utils";

export interface ActivityTimelineViewProps {
  activities: ActivityItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onPreview: (activity: ActivityItem) => void;
  onEdit: (activity: ActivityItem) => void;
  onDuplicate: (activity: ActivityItem) => void;
  onDelete: (activity: ActivityItem) => void;
  onToggleCurrent: (activity: ActivityItem) => void;
  onToggleFeatured: (activity: ActivityItem) => void;
  onAddWithCategory?: (category: string) => void;
}

export function getTypeConfig(t: Translations): Record<
  string,
  {
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    badgeBg: string;
  }
> {
  return {
    ORGANIZATION: {
      label: t.admin.activities.catOrgLabel,
      description: t.admin.activities.catOrgDesc,
      icon: Users2,
      color: "text-amber-600 dark:text-amber-400",
      badgeBg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40",
    },
    CAMPUS_EVENT: {
      label: t.admin.activities.catEventLabel,
      description: t.admin.activities.catEventDesc,
      icon: Calendar,
      color: "text-sky-600 dark:text-sky-400",
      badgeBg: "bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/40",
    },
    ACADEMIC: {
      label: t.admin.activities.catAcademicLabel,
      description: t.admin.activities.catAcademicDesc,
      icon: BookOpen,
      color: "text-[#800020] dark:text-[#ffb2b6]",
      badgeBg: "bg-rose-50/70 dark:bg-[#6b081e]/20 border-rose-200/80 dark:border-[#800020]/40",
    },
    VOLUNTEER: {
      label: t.admin.activities.catVolunteerLabel,
      description: t.admin.activities.catVolunteerDesc,
      icon: HeartHandshake,
      color: "text-emerald-600 dark:text-emerald-400",
      badgeBg: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40",
    },
    COMPETITION: {
      label: t.admin.activities.catCompetitionLabel,
      description: t.admin.activities.catCompetitionDesc,
      icon: Trophy,
      color: "text-rose-600 dark:text-rose-400",
      badgeBg: "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/40",
    },
    OTHER: {
      label: t.admin.activities.catOtherLabel,
      description: t.admin.activities.catOtherDesc,
      icon: Layers,
      color: "text-zinc-600 dark:text-zinc-400",
      badgeBg: "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800",
    },
  };
}

const TYPE_ORDER = [
  "ORGANIZATION",
  "CAMPUS_EVENT",
  "ACADEMIC",
  "VOLUNTEER",
  "COMPETITION",
  "OTHER",
];

function formatDuration(start: Date, end: Date | null, isCurrent: boolean, language: string): string {
  try {
    const startDate = new Date(start);
    const endDate = isCurrent || !end ? new Date() : new Date(end);
    const totalMonths =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      (endDate.getMonth() - startDate.getMonth()) +
      1;
    if (totalMonths <= 0) return "";
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const isEn = language === "en";
    if (years > 0 && months > 0) {
      return isEn ? `${years} yrs ${months} mos` : `${years} thn ${months} bln`;
    }
    if (years > 0) {
      return isEn ? `${years} ${years === 1 ? "yr" : "yrs"}` : `${years} thn`;
    }
    return isEn ? `${months} ${months === 1 ? "mo" : "mos"}` : `${months} bln`;
  } catch {
    return "";
  }
}

export function ActivityTimelineView({
  activities,
  selectedIds = [],
  onSelectRow,
  onPreview,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleCurrent,
  onToggleFeatured,
  onAddWithCategory,
}: ActivityTimelineViewProps) {
  const { t, language } = useLanguage();
  const typeConfig = useMemo(() => getTypeConfig(t), [t]);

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

  // If only 1 group or flat filter, render a simple timeline
  if (groupedActivities.length <= 1) {
    return (
      <Timeline size="md" className="py-2">
        {activities.map((item, index) => {
          const config = typeConfig[item.type] || typeConfig.OTHER;
          return (
            <ActivityTimelineCard
              key={item.id}
              item={item}
              isSelected={selectedIds.includes(item.id)}
              onSelectRow={onSelectRow}
              groupMeta={config}
              IconComp={config.icon}
              isLast={index === activities.length - 1}
              onPreview={onPreview}
              onEdit={onEdit}
              onDuplicate={onDuplicate}
              onDelete={onDelete}
              onToggleCurrent={onToggleCurrent}
              onToggleFeatured={onToggleFeatured}
            />
          );
        })}
      </Timeline>
    );
  }

  // Multiple groups: render each classification as a dedicated section
  return (
    <div className="flex flex-col gap-10">
      {groupedActivities.map((group) => {
        const IconComp = group.icon;
        return (
          <section key={group.type} className="flex flex-col gap-4">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-[#27272a]">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-2xs ${group.meta.badgeBg}`}
                >
                  <IconComp className={`w-4 h-4 ${group.meta.color}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {group.meta.label}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                      {group.items.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {group.meta.description}
                  </p>
                </div>
              </div>

              {onAddWithCategory && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onAddWithCategory(group.type)}
                  className="self-start sm:self-auto text-xs"
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  {t.admin.activities.addInCategory.replace("{category}", group.meta.label.split(" ")[0])}
                </Button>
              )}
            </div>

            {/* Unbroken Timeline for this classification */}
            <Timeline size="md" className="py-1">
              {group.items.map((item, index) => (
                <ActivityTimelineCard
                  key={item.id}
                  item={item}
                  isSelected={selectedIds.includes(item.id)}
                  onSelectRow={onSelectRow}
                  groupMeta={group.meta}
                  IconComp={IconComp}
                  isLast={index === group.items.length - 1}
                  onPreview={onPreview}
                  onEdit={onEdit}
                  onDuplicate={onDuplicate}
                  onDelete={onDelete}
                  onToggleCurrent={onToggleCurrent}
                  onToggleFeatured={onToggleFeatured}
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

interface ActivityTimelineCardProps {
  item: ActivityItem;
  isSelected?: boolean;
  onSelectRow?: (id: number, selected: boolean) => void;
  groupMeta: {
    label: string;
    description: string;
    color: string;
    badgeBg: string;
  };
  IconComp: React.ComponentType<{ className?: string }>;
  isLast: boolean;
  onPreview: (activity: ActivityItem) => void;
  onEdit: (activity: ActivityItem) => void;
  onDuplicate: (activity: ActivityItem) => void;
  onDelete: (activity: ActivityItem) => void;
  onToggleCurrent: (activity: ActivityItem) => void;
  onToggleFeatured: (activity: ActivityItem) => void;
}

function ActivityTimelineCard({
  item,
  isSelected = false,
  onSelectRow,
  groupMeta,
  IconComp,
  isLast,
  onPreview,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleCurrent,
  onToggleFeatured,
}: ActivityTimelineCardProps) {
  const { t, language } = useLanguage();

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

  const duration = formatDuration(item.startDate, item.endDate, item.isCurrent, language);

  const isImage =
    item.attachmentUrl &&
    (item.attachmentUrl.endsWith(".png") ||
      item.attachmentUrl.endsWith(".jpg") ||
      item.attachmentUrl.endsWith(".jpeg") ||
      item.attachmentUrl.endsWith(".webp"));

  const isPdf = item.attachmentUrl?.endsWith(".pdf");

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
              : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#18181b]"
          }
        >
          <IconComp className={`w-4 h-4 ${groupMeta.color}`} />
        </TimelineDot>

        {/* Continuous solid connector line */}
        {!isLast && (
          <TimelineConnector
            variant="solid"
            className="my-0 w-0.5 bg-zinc-300 dark:bg-zinc-700 group-hover:bg-[#800020] dark:group-hover:bg-[#ffb2b6] transition-colors"
          />
        )}
      </TimelineSeparator>

      {/* Right Column: Card Content */}
      <TimelineContent className={isLast ? "pt-0 pb-2" : "pt-0 pb-8 sm:pb-10"}>
        <div
          className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#18181b] shadow-xs hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/30 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between ${
            isSelected
              ? "ring-2 ring-[#800020] dark:ring-[#c29b72] border-transparent shadow-md"
              : "border border-zinc-200 dark:border-[#27272a]"
          }`}
        >
          <div>
            {/* Header row: Category Badge, Status, Date */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider ${groupMeta.badgeBg} ${groupMeta.color}`}
                >
                  {groupMeta.label}
                </span>

                {item.isCurrent && (
                  <span className="inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800/40 gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {t.admin.activities.activeStatus}
                  </span>
                )}

                {item.isFeatured && (
                  <span className="inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 text-[10px] font-semibold border border-amber-200 dark:border-amber-800/40 gap-1 shadow-2xs">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> {t.admin.activities.featuredBadge}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 font-geist flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  {startDateStr} - {endDateStr}
                </span>
                {duration && (
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-[#25252a] text-[10px] font-medium text-zinc-600 dark:text-zinc-400 font-mono">
                    {duration}
                  </span>
                )}
              </div>
            </div>

            {/* Title & Organization */}
            <h3
              onClick={() => onPreview(item)}
              className="text-base font-bold text-zinc-900 dark:text-white leading-snug hover:text-[#800020] dark:hover:text-[#ffb2b6] cursor-pointer transition-colors"
            >
              {item.title}
            </h3>

            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-300 mt-1">
              <span className="font-semibold text-[#800020] dark:text-[#ffb2b6] flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" />
                {item.organization}
              </span>

              {item.role && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span>{t.admin.activities.rolePrefix} {item.role}</span>
                </>
              )}

              {item.location && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span className="flex items-center gap-1 text-zinc-400">
                    <MapPin className="w-3 h-3" />
                    {item.location}
                  </span>
                </>
              )}
            </div>

            {/* Description snippet */}
            {item.description && stripHtml(item.description) && (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-3 line-clamp-2 leading-relaxed">
                {stripHtml(item.description)}
              </p>
            )}

            {/* Attachment & Links pills */}
            <div className="flex flex-wrap items-center gap-2 mt-3 pt-2">
              {item.attachmentUrl && (
                <a
                  href={item.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] text-[11px] font-medium border border-rose-200 dark:border-[#800020]/40 hover:bg-rose-100 dark:hover:bg-[#6b081e]/30 transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>
                    {isPdf
                      ? t.admin.activities.attachmentPdfProof
                      : isImage
                      ? t.admin.activities.attachmentPhotoScan
                      : t.admin.activities.attachmentGeneral}
                  </span>
                </a>
              )}

              {item.linkUrl && (
                <a
                  href={item.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 text-[11px] font-medium border border-sky-200 dark:border-sky-800/40 hover:bg-sky-100 transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{t.admin.activities.webDocs}</span>
                </a>
              )}

              {item.skills &&
                item.skills
                  .split(",")
                  .slice(0, 3)
                  .map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-[#242429] text-zinc-600 dark:text-zinc-300 text-[10px] font-medium"
                    >
                      {s.trim()}
                    </span>
                  ))}
            </div>
          </div>

          {/* Action row */}
          <div className="pt-3 mt-4 border-t border-zinc-100 dark:border-[#242428] flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleCurrent(item)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  item.isCurrent
                    ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100"
                    : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#25252a]"
                }`}
              >
                {item.isCurrent ? t.admin.activities.markCompleted : t.admin.activities.markActive}
              </button>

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
                      : "text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-[#25252a]"
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${item.isFeatured ? "fill-amber-500" : ""}`} />
                </button>
              </Tooltip>
            </div>

            <div className="flex items-center gap-1">
              <Tooltip content={t.admin.activities.editTooltip} side="top">
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  aria-label={t.admin.activities.editTooltip}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#25252a] transition-colors cursor-pointer inline-flex"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </Tooltip>

              <AdminActionMenu
                mode="dots"
                size="sm"
                variant="ghost"
                align="end"
                ariaLabel={t.admin.activities.colActions || "Aksi Aktivitas"}
                items={[
                  {
                    label: t.admin.activities.viewDetailTooltip,
                    icon: <Eye className="w-4 h-4" />,
                    onClick: () => onPreview(item),
                  },
                  {
                    label: t.admin.activities.duplicateTooltip,
                    icon: <CopyCheck className="w-4 h-4" />,
                    onClick: () => onDuplicate(item),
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

              {onSelectRow && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-700/60 flex items-center"
                  title={`Pilih ${item.title}`}
                >
                  <AdminTableCheckbox
                    checked={isSelected}
                    onChange={(checked) => onSelectRow(item.id, checked)}
                    ariaLabel={`Pilih kegiatan ${item.title}`}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </TimelineContent>
    </TimelineItem>
  );
}

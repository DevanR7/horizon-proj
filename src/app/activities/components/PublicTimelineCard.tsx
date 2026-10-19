"use client";

import React from "react";
import {
  Calendar,
  Building2,
  MapPin,
  Sparkles,
  FileText,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import {
  TimelineItem,
  TimelineSeparator,
  TimelineDot,
  TimelineConnector,
  TimelineContent,
} from "@/components/ui";
import {
  type PublicActivityItem,
  type ActivityTypeMeta,
  formatDateRange,
  formatDuration,
  stripHtml,
} from "../types";

export interface PublicTimelineCardProps {
  item: PublicActivityItem;
  groupMeta: ActivityTypeMeta;
  IconComp: React.ComponentType<{ className?: string }>;
  isLast: boolean;
  isId: boolean;
  onPreview: (activity: PublicActivityItem) => void;
}

export function PublicTimelineCard({
  item,
  groupMeta,
  IconComp,
  isLast,
  isId,
  onPreview,
}: PublicTimelineCardProps) {
  const dateRangeStr = formatDateRange(
    item.startDate,
    item.endDate,
    item.isCurrent,
    isId
  );
  const durationStr = formatDuration(
    item.startDate,
    item.endDate,
    item.isCurrent,
    isId
  );

  const isImage =
    item.attachmentUrl &&
    (item.attachmentUrl.endsWith(".png") ||
      item.attachmentUrl.endsWith(".jpg") ||
      item.attachmentUrl.endsWith(".jpeg") ||
      item.attachmentUrl.endsWith(".webp"));

  const isPdf = item.attachmentUrl?.endsWith(".pdf");

  return (
    <TimelineItem isLast={isLast}>
      {/* Left Stem: Centered Dot + Vertical Connecting Line */}
      <TimelineSeparator>
        <TimelineDot
          variant={item.isCurrent ? "active" : "default"}
          size="md"
          className={
            item.isCurrent
              ? "border-emerald-500 text-emerald-500 shadow-md shadow-emerald-500/20 ring-4 ring-emerald-500/10"
              : `bg-white dark:bg-[#181615] border-stone-300 dark:border-[#383432]`
          }
        >
          <IconComp className={`w-4 h-4 ${groupMeta.color}`} />
        </TimelineDot>

        {!isLast && (
          <TimelineConnector
            variant="solid"
            className="my-0 w-0.5 bg-stone-200 dark:bg-[#2E2A27] group-hover:bg-[#C29B72] dark:group-hover:bg-[#e9bf93] transition-colors"
          />
        )}
      </TimelineSeparator>

      {/* Right Column: Card Content */}
      <TimelineContent className={isLast ? "pt-0 pb-2" : "pt-0 pb-8 sm:pb-10"}>
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#181615] border border-stone-200/80 dark:border-[#2E2A27] shadow-sm hover:border-[#C29B72]/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
          <div>
            {/* Header row: Badge, Status, Date */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border uppercase tracking-wider font-mono ${groupMeta.badgeBg}`}
                >
                  {isId ? groupMeta.labelId : groupMeta.labelEn}
                </span>

                {item.isCurrent && (
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{isId ? "Aktif Berlangsung" : "Currently Active"}</span>
                  </span>
                )}

                {item.isFeatured && (
                  <span className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 text-[10px] font-semibold border border-amber-200 dark:border-amber-800/40 flex items-center gap-1 shadow-2xs">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>{isId ? "Unggulan" : "Featured"}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-stone-500 dark:text-stone-400 font-mono flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-stone-400" />
                  {dateRangeStr}
                </span>
                {durationStr && (
                  <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-[#201d1b] text-[10px] font-medium text-stone-600 dark:text-stone-400 font-mono">
                    {durationStr}
                  </span>
                )}
              </div>
            </div>

            {/* Title & Organization */}
            <h3
              onClick={() => onPreview(item)}
              className="text-lg sm:text-xl font-bold font-geist text-[#1e1b19] dark:text-white leading-snug hover:text-[#8f663c] dark:hover:text-[#e9bf93] cursor-pointer transition-colors"
            >
              {item.title}
            </h3>

            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 dark:text-stone-300 mt-1.5">
              <span className="font-semibold text-[#8f663c] dark:text-[#e9bf93] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {item.organization}
              </span>

              {item.role && (
                <>
                  <span className="text-stone-300 dark:text-stone-700">•</span>
                  <span className="font-medium text-stone-700 dark:text-stone-300">
                    {isId ? "Peran: " : "Role: "}
                    {item.role}
                  </span>
                </>
              )}

              {item.location && (
                <>
                  <span className="text-stone-300 dark:text-stone-700">•</span>
                  <span className="flex items-center gap-1 text-stone-400">
                    <MapPin className="w-3 h-3 text-[#C29B72]" />
                    {item.location}
                  </span>
                </>
              )}
            </div>

            {/* Description (clean plain text snippet without raw HTML tags) */}
            {item.description && stripHtml(item.description) && (
              <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] mt-3 line-clamp-2 leading-relaxed font-light">
                {stripHtml(item.description)}
              </p>
            )}

            {/* Skills & Badges */}
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-2">
              {item.skills &&
                item.skills
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, 4)
                  .map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-md bg-stone-100 dark:bg-[#201d1b] text-stone-600 dark:text-stone-300 text-[10px] font-mono border border-stone-200/60 dark:border-[#2E2A27]"
                    >
                      {s}
                    </span>
                  ))}

              {item.attachmentUrl && (
                <a
                  href={item.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300 text-[11px] font-medium border border-purple-200 dark:border-purple-800/40 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>
                    {isPdf
                      ? isId
                        ? "Dokumen PDF"
                        : "PDF Document"
                      : isImage
                      ? isId
                        ? "Foto / Berkas"
                        : "Image / Proof"
                      : isId
                      ? "Lampiran"
                      : "Attachment"}
                  </span>
                </a>
              )}

              {item.linkUrl && (
                <a
                  href={item.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-300 text-[11px] font-medium border border-sky-200 dark:border-sky-800/40 hover:bg-sky-100 dark:hover:bg-sky-900/40 transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isId ? "Tautan Web" : "Web Link"}</span>
                </a>
              )}
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-3 mt-4 border-t border-stone-100 dark:border-[#24211f] flex items-center justify-between">
            <span className="font-mono text-[10px] text-stone-400">
              REF. ACT-{item.id.toString().padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={() => onPreview(item)}
              className="text-xs font-semibold text-[#8f663c] dark:text-[#e9bf93] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{isId ? "Lihat Rincian" : "View Details"}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </TimelineContent>
    </TimelineItem>
  );
}

"use client";

import React from "react";
import {
  Calendar,
  Building2,
  MapPin,
  BookmarkCheck,
  FileText,
  ExternalLink,
  ArrowRight,
  ArrowUpRight,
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
  type ActivityViewMode,
  formatYearRange,
  formatDuration,
  stripHtml,
  parseDescriptionBullets,
} from "../types";

export interface PublicTimelineCardProps {
  item: PublicActivityItem;
  groupMeta: ActivityTypeMeta;
  IconComp: React.ComponentType<{ className?: string }>;
  isLast: boolean;
  isId: boolean;
  onPreview: (activity: PublicActivityItem) => void;
  viewMode?: ActivityViewMode;
}

export function PublicTimelineCard({
  item,
  groupMeta,
  IconComp,
  isLast,
  isId,
  onPreview,
  viewMode = "timeline",
}: PublicTimelineCardProps) {
  const yearRangeStr = formatYearRange(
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

  const bullets = item.description ? parseDescriptionBullets(item.description) : [];
  const cleanSnippet = item.description ? stripHtml(item.description) : "";

  // The Card Body Content
  const cardContent = (
    <div
      tabIndex={0}
      role="button"
      onClick={() => onPreview(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPreview(item);
        }
      }}
      aria-label={`${item.title} - ${item.organization}`}
      className="group relative p-5 sm:p-6 rounded-2xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mono-accent transition-all duration-300 flex flex-col justify-between cursor-pointer shadow-xs hover:shadow-md motion-reduce:transition-none"
    >
      <div>
        {/* Top Header Row: Category Badge, Active Status, Period Year Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Category Pill */}
            <span className="px-2.5 py-0.5 rounded-md bg-mono-surface-muted text-mono-text-secondary text-[11px] font-mono border border-mono-border-subtle flex items-center gap-1.5">
              <IconComp className="w-3 h-3 text-mono-text-primary" />
              <span>{isId ? groupMeta.labelId : groupMeta.labelEn}</span>
            </span>

            {/* Active Status */}
            {item.isCurrent && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-medium flex items-center gap-1 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>{isId ? "Aktif" : "Active"}</span>
              </span>
            )}

            {/* Featured */}
            {item.isFeatured && (
              <span className="px-2 py-0.5 rounded-md bg-mono-text-primary/10 text-mono-text-primary text-[10px] font-mono font-medium flex items-center gap-1 border border-mono-border-subtle">
                <BookmarkCheck className="w-3 h-3 text-mono-accent" />
                <span>{isId ? "Unggulan" : "Featured"}</span>
              </span>
            )}
          </div>

          {/* Period Year Range */}
          <div className="flex items-center gap-1.5 text-xs text-mono-text-secondary font-mono bg-mono-surface-muted px-2.5 py-0.5 rounded-md border border-mono-border-subtle">
            <Calendar className="w-3.5 h-3.5 text-mono-text-muted" />
            <span>{yearRangeStr}</span>
            {durationStr && <span className="text-mono-text-muted hidden sm:inline">({durationStr})</span>}
          </div>
        </div>

        {/* Title / Role */}
        <h3 className="text-lg sm:text-xl font-bold font-sans text-mono-text-primary leading-snug group-hover:text-mono-accent transition-colors">
          {item.title}
        </h3>

        {/* Organization Subtitle */}
        <div className="flex flex-col gap-0.5 mt-1.5">
          <p className="text-xs sm:text-sm text-mono-text-secondary font-medium font-sans flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-mono-text-muted shrink-0" />
            <span>{item.organization}</span>
            {item.role && item.role !== item.title && (
              <>
                <span className="text-mono-text-muted">·</span>
                <span className="font-mono text-xs">{item.role}</span>
              </>
            )}
          </p>

          {item.location && (
            <p className="flex items-center gap-1.5 text-xs text-mono-text-muted font-sans truncate max-w-lg mt-0.5">
              <MapPin className="w-3 h-3 text-mono-text-muted shrink-0" />
              <span className="truncate">{item.location}</span>
            </p>
          )}
        </div>

        {/* Description: Clean Bullet Points (filtered) or plain snippet */}
        {bullets.length > 0 ? (
          <ul className="space-y-1.5 mt-3.5 text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans">
            {bullets.slice(0, 3).map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-mono-text-primary mt-0.5 font-mono text-xs select-none">▸</span>
                <span className="line-clamp-2">{bullet}</span>
              </li>
            ))}
          </ul>
        ) : cleanSnippet ? (
          <p className="text-xs sm:text-sm text-mono-text-secondary mt-3 line-clamp-2 leading-relaxed font-light">
            {cleanSnippet}
          </p>
        ) : null}

        {/* Skills Tags */}
        {item.skills && (
          <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-2">
            {item.skills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 5)
              .map((skill, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-mono-surface-muted text-mono-text-secondary text-[10px] font-mono border border-mono-border-subtle"
                >
                  {skill}
                </span>
              ))}
          </div>
        )}
      </div>

      {/* Footer Action Row */}
      <div className="pt-3.5 mt-4 border-t border-mono-border-subtle flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {item.attachmentUrl && (
            <a
              href={item.attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-2.5 py-1 rounded-md bg-mono-surface-muted hover:bg-mono-border-subtle text-mono-text-primary text-[11px] font-mono border border-mono-border-subtle transition-colors flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>
                {isPdf
                  ? isId ? "Piagam / Berkas" : "Document"
                  : isImage
                  ? isId ? "Dokumentasi" : "Photo Proof"
                  : isId ? "Lampiran" : "Attachment"}
              </span>
              <ArrowUpRight className="w-3 h-3 text-mono-text-muted" />
            </a>
          )}

          {item.linkUrl && (
            <a
              href={item.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-2.5 py-1 rounded-md bg-mono-surface-muted hover:bg-mono-border-subtle text-mono-text-primary text-[11px] font-mono border border-mono-border-subtle transition-colors flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{isId ? "Tautan Web" : "Web Link"}</span>
              <ArrowUpRight className="w-3 h-3 text-mono-text-muted" />
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(item);
          }}
          className="text-xs font-mono text-mono-text-primary hover:text-mono-accent flex items-center gap-1 cursor-pointer transition-colors group-hover:translate-x-0.5"
        >
          <span>{isId ? "Rincian" : "Details"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  // If in Grid view mode: return clean bento card directly without timeline stem
  if (viewMode === "grid") {
    return cardContent;
  }

  // In Timeline view mode: wrap in Timeline components with Monochrome styling
  return (
    <TimelineItem isLast={isLast}>
      {/* Left Stem: Centered Dot + Vertical Connecting Line */}
      <TimelineSeparator>
        <TimelineDot
          variant={item.isCurrent ? "active" : "default"}
          size="md"
          className={
            item.isCurrent
              ? "border-mono-text-primary bg-mono-surface text-mono-text-primary ring-4 ring-mono-canvas shadow-xs"
              : "bg-mono-surface border-mono-border-subtle text-mono-text-secondary"
          }
        >
          <IconComp className="w-3.5 h-3.5 text-mono-text-primary" />
        </TimelineDot>

        {!isLast && (
          <TimelineConnector
            variant="solid"
            className="my-0 w-px bg-mono-border-subtle transition-colors"
          />
        )}
      </TimelineSeparator>

      {/* Right Column: Card Content */}
      <TimelineContent className={isLast ? "pt-0 pb-2" : "pt-0 pb-8 sm:pb-10"}>
        {cardContent}
      </TimelineContent>
    </TimelineItem>
  );
}

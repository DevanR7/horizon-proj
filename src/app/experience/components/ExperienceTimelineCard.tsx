"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { sanitizeHtml } from "@/lib/sanitize";
import {
  type ExperienceItemDTO,
  formatExperiencePeriod,
  calculateDurationText,
  extractExperienceMetadata,
  formatDescriptionHtml,
} from "../types";

export interface ExperienceTimelineCardProps {
  item: ExperienceItemDTO;
  idx: number;
  totalItems: number;
  isExpanded?: boolean;
  toggleCard?: (id: number) => void;
  dotRef?: (el: HTMLDivElement | null) => void;
  onSelectTech?: (tech: string) => void;
}

export function getEmploymentLabel(type?: string | null, isId = true) {
  if (type === "INTERNSHIP") return isId ? "Magang / Riset" : "Internship";
  if (type === "CONTRACT") return isId ? "Kontrak" : "Contract";
  if (type === "FREELANCE") return "Freelance";
  if (type === "PART_TIME") return "Part-time";
  return isId ? "Penuh Waktu" : "Full-time";
}

export function ExperienceTimelineCard({
  item,
  idx,
  totalItems,
  isExpanded: controlledExpanded,
  toggleCard,
  dotRef,
  onSelectTech,
}: ExperienceTimelineCardProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const [localExpanded, setLocalExpanded] = useState(false);
  const isExpanded =
    controlledExpanded !== undefined ? controlledExpanded : localExpanded;

  const handleToggle = () => {
    if (toggleCard) {
      toggleCard(item.id);
    } else {
      setLocalExpanded(!localExpanded);
    }
  };

  const { startFormatted, endFormatted } = formatExperiencePeriod(
    item.startDate,
    item.endDate,
    item.isCurrent,
    language,
    item.type
  );
  const duration = calculateDurationText(
    item.startDate,
    item.endDate,
    item.isCurrent,
    language
  );

  const { tags, badge } = extractExperienceMetadata(item, isId);
  const rawFormattedHtml = formatDescriptionHtml(item.description);
  const sanitizedHtml = sanitizeHtml(rawFormattedHtml);

  // Check if content is long enough to warrant a collapsible toggle
  const isLengthy = (item.description || "").length > 320;

  // Period label e.g. "2022 - SEKARANG" or "2016 - 2020"
  const periodLabel = `${startFormatted.toUpperCase()} - ${endFormatted.toUpperCase()}`;

  return (
    <article className="timeline-entry relative group">
      {/* ─── Vertical Spine Connecting to Next Item (Pure CSS, 0 JS Layout Thrashing) ─── */}
      {idx < totalItems - 1 && (
        <div
          aria-hidden="true"
          className="absolute -left-[32px] sm:-left-[40px] top-7 bottom-[-52px] sm:bottom-[-60px] w-[32px] sm:w-[40px] flex justify-center pointer-events-none z-0"
        >
          <div className="w-[2px] h-full bg-mono-border-subtle" />
        </div>
      )}

      {/* ─── Milestone Bullet Node ─── */}
      <div
        aria-hidden="true"
        className="absolute -left-[32px] sm:-left-[40px] top-7 w-[32px] sm:w-[40px] flex items-center justify-center pointer-events-none z-10"
      >
        <div className="relative flex items-center justify-center">
          <div
            ref={dotRef}
            className="w-4 h-4 rounded-full bg-mono-canvas border-2 border-mono-text-primary dark:border-mono-accent shadow-[0_0_8px_rgba(56,189,248,0.2)] flex items-center justify-center transition-transform duration-200 group-hover:scale-125 motion-reduce:group-hover:scale-100 motion-reduce:transition-none z-10"
          >
            <div
              className={`w-1.5 h-1.5 rounded-full ${
                item.isCurrent
                  ? "bg-mono-accent shadow-[0_0_6px_rgba(56,189,248,1)]"
                  : "bg-mono-text-primary"
              }`}
            />
          </div>
        </div>
      </div>

      {/* ─── Card Container (Monochrome Editorial Glassmorphic Card) ─── */}
      <div className="p-5 sm:p-6 lg:p-7 bg-mono-surface/85 backdrop-blur-md rounded-2xl shadow-xs border border-mono-border-subtle transition-all duration-300 hover:border-mono-border-hover dark:hover:border-mono-accent/50 hover:shadow-lg dark:hover:shadow-black/50 motion-reduce:transition-none">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7">
          {/* Left Metadata Column (md:col-span-4) */}
          <div className="md:col-span-4 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-sans text-[11px] sm:text-xs font-semibold text-mono-accent tracking-wide">
                {periodLabel}
              </span>
              {duration && (
                <span className="font-sans text-[10px] sm:text-[11px] text-mono-text-muted font-normal">
                  ({duration})
                </span>
              )}
            </div>

            <h4 className="font-sans text-sm sm:text-base font-bold text-mono-text-primary leading-snug">
              {item.institution}
            </h4>

            <div className="text-[11px] sm:text-xs text-mono-text-muted flex flex-wrap items-center gap-1.5 font-sans font-medium">
              {item.location && <span>{item.location}</span>}
              {item.location && item.employmentType && (
                <span className="opacity-50">•</span>
              )}
              {item.employmentType && (
                <span>{getEmploymentLabel(item.employmentType, isId)}</span>
              )}
            </div>

            {/* Tech Badges / Skills Pills */}
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTech?.(tag);
                    }}
                    className="px-2 py-0.5 rounded-md bg-mono-tag-bg border border-mono-border-subtle/50 font-sans text-[10px] sm:text-[11px] text-mono-tag-text font-medium hover:border-mono-accent/50 hover:text-mono-accent transition-colors cursor-pointer motion-reduce:transition-none"
                    aria-label={`${isId ? "Filter riwayat dengan keahlian" : "Filter timeline by skill"} ${tag}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Editorial Content (md:col-span-8) */}
          <div className="md:col-span-8 flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-sans text-base sm:text-lg font-bold text-mono-text-primary">
                {item.position}
              </h3>
              {badge && (
                <span className="font-sans text-[11px] sm:text-xs font-semibold text-mono-accent bg-mono-accent-subtle border border-mono-accent/25 px-2.5 py-0.5 rounded-full">
                  {badge}
                </span>
              )}
            </div>

            {/* Rich Content / Description Stream (Respects RichText Editor Alignment) */}
            <div className="relative font-sans pt-0.5">
              <div
                className={`text-xs sm:text-sm text-mono-text-secondary leading-relaxed space-y-2.5 transition-all
                  [&_p]:leading-relaxed
                  [&_blockquote]:pl-3.5 [&_blockquote]:border-l-2 [&_blockquote]:border-mono-accent/50 [&_blockquote]:italic [&_blockquote]:my-2 [&_blockquote]:text-mono-text-secondary
                  [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:mt-1.5 [&_ul]:list-none [&_ul]:pl-0
                  [&_ol]:flex [&_ol]:flex-col [&_ol]:gap-1.5 [&_ol]:mt-1.5 [&_ol]:pl-4
                  [&_li]:relative [&_li]:flex [&_li]:items-start [&_li]:gap-2 [&_li]:leading-relaxed
                  [&_li>strong]:text-mono-text-primary [&_li>strong]:font-semibold
                  [&_li>b]:text-mono-text-primary [&_li>b]:font-semibold
                  [&_strong]:text-mono-text-primary [&_strong]:font-semibold
                  [&_b]:text-mono-text-primary [&_b]:font-semibold
                  [&_ul>li]:before:content-[''] [&_ul>li]:before:w-1.5 [&_ul>li]:before:h-1.5 [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-mono-accent [&_ul>li]:before:shrink-0 [&_ul>li]:before:mt-1.5
                  [&_[align='justify']]:text-justify [&_[align='justify']_*]:text-justify
                  [&_[align='left']]:text-left [&_[align='left']_*]:text-left
                  [&_[align='center']]:text-center [&_[align='center']_*]:text-center
                  [&_[align='right']]:text-right [&_[align='right']_*]:text-right
                  [&_[style*='text-align:_justify']]:text-justify [&_[style*='text-align:_justify']_*]:text-justify
                  [&_[style*='text-align:justify']]:text-justify [&_[style*='text-align:justify']_*]:text-justify
                  [&_[style*='text-align:_left']]:text-left [&_[style*='text-align:_left']_*]:text-left
                  [&_[style*='text-align:left']]:text-left [&_[style*='text-align:left']_*]:text-left
                  [&_[style*='text-align:_center']]:text-center [&_[style*='text-align:_center']_*]:text-center
                  [&_[style*='text-align:center']]:text-center [&_[style*='text-align:center']_*]:text-center
                  [&_[style*='text-align:_right']]:text-right [&_[style*='text-align:_right']_*]:text-right
                  [&_[style*='text-align:right']]:text-right [&_[style*='text-align:right']_*]:text-right
                  ${isLengthy && !isExpanded ? "line-clamp-4 overflow-hidden" : ""}`}
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
              />

              {/* Collapsible toggle for lengthy entries */}
              {isLengthy && (
                <button
                  type="button"
                  onClick={handleToggle}
                  aria-expanded={isExpanded}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-mono-accent hover:underline cursor-pointer min-h-[32px] py-1"
                >
                  <span>
                    {isExpanded
                      ? isId
                        ? "Ciutkan Deskripsi"
                        : "Show Less"
                      : isId
                      ? "Lihat Selengkapnya"
                      : "Show Full Description"}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default ExperienceTimelineCard;

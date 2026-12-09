"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calendar,
  ChevronDown,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  HeartHandshake,
  Layers,
  Terminal,
  Trophy,
  Users,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import { sanitizeHtml } from "@/lib/sanitize";
import { stripHtml } from "@/lib/utils";
import {
  type ExperienceItemDTO,
  formatExperiencePeriod,
  calculateDurationText,
  extractExperienceMetadata,
  formatDescriptionHtml,
} from "../types";

const COLLAPSED_HEIGHT = 138;
const OVERFLOW_THRESHOLD = COLLAPSED_HEIGHT + 24;

export interface ExperienceTimelineCardProps {
  item: ExperienceItemDTO;
  idx: number;
  totalItems: number;
  isExpanded?: boolean;
  toggleCard?: (id: number) => void;
  dotRef?: (el: HTMLDivElement | null) => void;
  onSelectTech?: (tech: string) => void;
  selectedTech?: string | null;
  onHeightSettled?: () => void;
}

export function getEmploymentLabel(type?: string | null, isId = true) {
  if (type === "INTERNSHIP") return isId ? "Magang / Riset" : "Internship";
  if (type === "CONTRACT") return isId ? "Kontrak & Konsultasi" : "Contract & Advisory";
  if (type === "FREELANCE") return isId ? "Proyek Sistem & Lepas" : "System Projects & Freelance";
  if (type === "PART_TIME") return isId ? "Paruh Waktu" : "Part-time";
  return isId ? "Penuh Waktu" : "Full-time";
}

interface NodeVariantConfig {
  shapeClass: string;
  innerClass?: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  dotOffsetClass: string;
}

function getMilestoneNodeConfig(item: ExperienceItemDTO): NodeVariantConfig {
  if (item.type === "EDUCATION") {
    return {
      shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-full ring-1 ring-mono-border-subtle/60 ring-offset-2 ring-offset-mono-canvas",
      icon: GraduationCap,
      dotOffsetClass: "-top-0.5 -right-0.5",
    };
  }

  if (item.type === "ORGANIZATION") {
    if (item.activityType === "VOLUNTEER") {
      return {
        shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-full border-dashed",
        icon: HeartHandshake,
        dotOffsetClass: "-top-0.5 -right-0.5",
      };
    }
    if (item.activityType === "COMPETITION") {
      return {
        shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-lg",
        icon: Trophy,
        dotOffsetClass: "-top-0.5 -right-0.5",
      };
    }
    if (item.activityType === "ACADEMIC") {
      return {
        shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-xl",
        icon: BookOpen,
        dotOffsetClass: "-top-0.5 -right-0.5",
      };
    }
    if (item.activityType === "CAMPUS_EVENT") {
      return {
        shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-xl",
        icon: Calendar,
        dotOffsetClass: "-top-0.5 -right-0.5",
      };
    }
    return {
      shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-xl",
      icon: Users,
      dotOffsetClass: "-top-0.5 -right-0.5",
    };
  }

  if (item.employmentType === "FREELANCE") {
    return {
      shapeClass: "w-6 h-6 sm:w-[26px] sm:h-[26px] rotate-45 rounded-[7px]",
      innerClass: "-rotate-45 flex items-center justify-center",
      icon: Terminal,
      dotOffsetClass: "-top-1 -right-1 -rotate-45",
    };
  }

  if (item.employmentType === "INTERNSHIP") {
    return {
      shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-full border-dashed",
      icon: Compass,
      dotOffsetClass: "-top-0.5 -right-0.5",
    };
  }

  if (item.employmentType === "CONTRACT" || item.employmentType === "PART_TIME") {
    return {
      shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-lg",
      icon: Layers,
      dotOffsetClass: "-top-0.5 -right-0.5",
    };
  }

  return {
    shapeClass: "w-7 h-7 sm:w-8 sm:h-8 rounded-lg",
    icon: Briefcase,
    dotOffsetClass: "-top-0.5 -right-0.5",
  };
}

export function ExperienceTimelineCard({
  item,
  idx,
  totalItems,
  isExpanded: controlledExpanded,
  toggleCard,
  dotRef,
  onSelectTech,
  selectedTech,
  onHeightSettled,
}: ExperienceTimelineCardProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const prefersReduced = useReducedMotion();

  const [localExpanded, setLocalExpanded] = useState(false);
  const isExpanded =
    controlledExpanded !== undefined ? controlledExpanded : localExpanded;

  const contentRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);

  const handleToggle = () => {
    if (toggleCard) {
      toggleCard(item.id);
    } else {
      setLocalExpanded((prev) => !prev);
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

  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const updateHeight = () => {
      const h = el.scrollHeight;
      setMeasuredHeight((prev) => (prev === h ? prev : h));
    };

    updateHeight();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sanitizedHtml]);

  const plainTextLength = stripHtml(item.description).trim().length;
  const isLengthy =
    measuredHeight > 0
      ? measuredHeight > OVERFLOW_THRESHOLD
      : plainTextLength > 260;

  const periodLabel = `${startFormatted} - ${endFormatted}`;

  const roleBadge =
    item.type === "WORK"
      ? getEmploymentLabel(item.employmentType, isId)
      : badge;

  const nodeConfig = getMilestoneNodeConfig(item);
  const NodeIcon = nodeConfig.icon;
  const hasNextCard = idx < totalItems - 1;

  return (
    <article
      data-gsap-item
      data-period={periodLabel}
      className="timeline-entry relative group min-w-0"
    >
      {/* Static connector strictly bridging this node center to the next card's node center (never overshoots last dot) */}
      {hasNextCard && (
        <div
          aria-hidden="true"
          className="absolute -left-[18px] sm:-left-[24px] -translate-x-1/2 top-[30px] sm:top-[34px] h-[calc(100%+1.25rem)] sm:h-[calc(100%+1.75rem)] w-[2px] bg-mono-border-subtle pointer-events-none z-0"
        />
      )}

      {/* Varied Milestone Node Emblem centered directly on spine (transform-free wrapper keeps offsetTop exact) */}
      <div
        aria-hidden="true"
        className="absolute -left-[36px] sm:-left-[48px] top-[14px] sm:top-[18px] h-8 w-[36px] sm:w-[48px] flex items-center justify-center pointer-events-none z-10"
      >
        <div
          ref={dotRef}
          data-scroll-node={!item.isCurrent ? "true" : undefined}
          className={`relative bg-mono-canvas border-[1.5px] flex items-center justify-center transition-all duration-300 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100 motion-reduce:transition-none ${
            nodeConfig.shapeClass
          } ${
            item.isCurrent
              ? "border-sky-600 dark:border-sky-400 text-sky-600 dark:text-sky-400 shadow-[0_0_0_3px_rgba(56,189,248,0.16)]"
              : "border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 group-hover:border-slate-700 dark:group-hover:border-slate-300 group-hover:text-slate-900 dark:group-hover:text-white data-[active=true]:border-sky-600/75 dark:data-[active=true]:border-sky-400/75 data-[active=true]:text-sky-700 dark:data-[active=true]:text-sky-300 data-[active=true]:shadow-[0_0_0_3px_rgba(56,189,248,0.12)]"
          }`}
        >
          <span className={nodeConfig.innerClass || "flex items-center justify-center"}>
            <NodeIcon className="w-3.5 h-3.5" aria-hidden={true} />
          </span>

          {item.isCurrent && (
            <span
              className={`absolute ${nodeConfig.dotOffsetClass} w-2.5 h-2.5 rounded-full bg-sky-500 ring-2 ring-mono-canvas motion-safe:animate-pulse`}
            />
          )}
        </div>
      </div>

      {/* Monochrome Editorial Timeline Card with subtle GSAP Scroll Focus */}
      <div className="p-5 sm:p-6 lg:p-7 bg-mono-surface rounded-2xl border border-mono-border-subtle transition-all duration-300 hover:border-mono-border-hover group-data-[card-active=true]:border-sky-500/35 dark:group-data-[card-active=true]:border-sky-400/35 group-data-[card-active=true]:shadow-[0_6px_28px_-14px_rgba(56,189,248,0.18)] min-w-0 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7">
          {/* Left Metadata Column (md:col-span-4) */}
          <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="font-geist tabular-nums text-xs sm:text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
                {periodLabel}
              </span>
              {duration && (
                <span className="font-sans text-xs text-slate-500 dark:text-slate-400">
                  ({duration})
                </span>
              )}
            </div>

            <h4 className="font-sans text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-200 leading-snug">
              {item.institution}
            </h4>

            {item.location && (
              <div className="text-xs text-slate-500 dark:text-slate-400 font-sans">
                {item.location}
              </div>
            )}

            {/* Tech / Skill Tags */}
            {tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {tags.map((tag) => {
                  const isActive =
                    Boolean(selectedTech) &&
                    selectedTech?.toLowerCase() === tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTech?.(tag);
                      }}
                      className={`max-w-full px-2.5 py-1 rounded-md border font-sans text-xs font-medium whitespace-normal break-words text-left transition-colors cursor-pointer min-h-[34px] sm:min-h-0 motion-reduce:transition-none ${
                        isActive
                          ? "bg-sky-500/15 border-sky-500/40 text-sky-700 dark:text-sky-300 font-semibold"
                          : "bg-mono-tag-bg border-mono-border-subtle text-mono-tag-text hover:border-mono-border-hover hover:text-slate-900 dark:hover:text-white"
                      }`}
                      aria-label={`${isId ? "Filter riwayat dengan keahlian" : "Filter timeline by skill"} ${tag}`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Narrative Column (md:col-span-8) */}
          <div className="md:col-span-8 min-w-0 flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-mono-border-subtle pb-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                <h3 className="font-geist text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight break-words min-w-0">
                  {item.position}
                </h3>
                {item.isCurrent && (
                  <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-[11px] font-geist font-medium shrink-0">
                    {isId ? "Aktif" : "Current"}
                  </span>
                )}
              </div>
              {roleBadge && (
                <span className="inline-flex items-center max-w-full min-w-0 font-geist text-[11px] font-medium leading-snug text-slate-700 dark:text-slate-300 bg-mono-surface-muted border border-mono-border-subtle px-2.5 py-1 rounded-xl whitespace-normal break-words [overflow-wrap:anywhere] text-left">
                  {roleBadge}
                </span>
              )}
            </div>

            {/* Smooth Animated Accordion Description */}
            <div className="relative font-sans">
              <motion.div
                initial={false}
                animate={
                  isLengthy
                    ? {
                        height: isExpanded
                          ? measuredHeight || "auto"
                          : COLLAPSED_HEIGHT,
                      }
                    : { height: "auto" }
                }
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                }
                onAnimationComplete={() => {
                  onHeightSettled?.();
                }}
                className={isLengthy ? "relative overflow-hidden" : "relative"}
              >
                <div
                  ref={contentRef}
                  className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-2.5
                    [&_p]:leading-relaxed
                    [&_blockquote]:pl-3.5 [&_blockquote]:border-l-2 [&_blockquote]:border-mono-border-hover [&_blockquote]:italic [&_blockquote]:my-2
                    [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:mt-1.5 [&_ul]:list-none [&_ul]:pl-0
                    [&_ol]:flex [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-5
                    [&_li]:relative [&_li]:leading-relaxed [&_li>p]:m-0 [&_li>p+p]:mt-1.5
                    [&_ul>li]:block [&_ul>li]:pl-4 [&_ul>li]:before:content-[''] [&_ul>li]:before:absolute [&_ul>li]:before:left-0 [&_ul>li]:before:top-[0.6em] [&_ul>li]:before:w-1.5 [&_ul>li]:before:h-1.5 [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-sky-600/70 dark:[&_ul>li]:before:bg-sky-400/70
                    [&_li>strong]:text-slate-900 dark:[&_li>strong]:text-white [&_li>strong]:font-semibold
                    [&_li>b]:text-slate-900 dark:[&_li>b]:text-white [&_li>b]:font-semibold
                    [&_strong]:text-slate-900 dark:[&_strong]:text-white [&_strong]:font-semibold
                    [&_b]:text-slate-900 dark:[&_b]:text-white [&_b]:font-semibold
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
                    [&_[style*='text-align:right']]:text-right [&_[style*='text-align:right']_*]:text-right"
                  dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                />

                <AnimatePresence initial={false}>
                  {isLengthy && !isExpanded && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.24,
                        ease: "easeOut",
                      }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-mono-surface via-mono-surface/85 to-transparent"
                    />
                  )}
                </AnimatePresence>
              </motion.div>

              {isLengthy && (
                <button
                  type="button"
                  onClick={handleToggle}
                  aria-expanded={isExpanded}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-geist font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer min-h-[44px] sm:min-h-[32px] py-1"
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
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                      isExpanded ? "rotate-180" : "rotate-0"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )}

              {(item.attachmentUrl || item.linkUrl) && (
                <div className="mt-3 pt-3 border-t border-mono-border-subtle flex flex-wrap items-center gap-2">
                  {item.attachmentUrl && (
                    <a
                      href={item.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 max-w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-mono-surface-muted border border-mono-border-subtle hover:border-mono-border-hover text-xs font-geist font-medium text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 break-words text-left">
                        {item.attachmentName?.trim() || (isId ? "Lampiran Dokumentasi" : "Attachment")}
                      </span>
                      <ArrowUpRight className="w-3 h-3 opacity-65 shrink-0" aria-hidden="true" />
                    </a>
                  )}

                  {item.linkUrl && (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-mono-surface-muted border border-mono-border-subtle hover:border-mono-border-hover text-xs font-geist font-medium text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isId ? "Tautan Resmi" : "Official Link"}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-65 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default ExperienceTimelineCard;

"use client";

import React from "react";
import {
  Calendar,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { useLanguage, T } from "@/context/LanguageContext";
import { sanitizeHtml } from "@/lib/sanitize";
import {
  type ExperienceItemDTO,
  formatExperiencePeriod,
  calculateDurationText,
} from "../types";
import { getEmploymentLabel } from "./WorkTimelineSection";

interface WorkTimelineCardProps {
  item: ExperienceItemDTO;
  idx: number;
  getDotRef: (idx: number) => (el: HTMLDivElement | null) => void;
  isExpanded: boolean;
  toggleCard: (id: number) => void;
  isWide?: boolean;
}

export function WorkTimelineCard({
  item,
  idx,
  getDotRef,
  isExpanded,
  toggleCard,
  isWide = false,
}: WorkTimelineCardProps) {
  const { language, t } = useLanguage();

  const { startFormatted, endFormatted } = formatExperiencePeriod(
    item.startDate,
    item.endDate,
    item.isCurrent,
    language,
    "WORK"
  );
  const duration = calculateDurationText(
    item.startDate,
    item.endDate,
    item.isCurrent,
    language
  );

  if (isWide) {
    return (
      <div key={item.id} className="relative pl-12 sm:pl-16 group">
        {/* Node (Mathematically Centered, Flush Line Connection) */}
        <div
          ref={getDotRef(idx)}
          className="absolute left-5 -translate-x-1/2 top-7 w-5 h-5 flex items-center justify-center pointer-events-none z-10"
        >
          <div className="w-3.5 h-3.5 rounded-full bg-white dark:bg-[#121217] border-2 border-rose-500 shadow-sm shadow-rose-500/25 ring-4 ring-rose-500/10 group-hover:scale-125 transition-transform duration-200" />
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-white/85 dark:bg-[#16161c]/80 backdrop-blur-md border border-zinc-200/90 dark:border-white/[0.08] shadow-xs hover:border-rose-500/40 hover:shadow-lg transition-all duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Role, Company, Period, Meta (4 cols) */}
            <div className="lg:col-span-4 space-y-2">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="font-geist text-xl font-bold text-zinc-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                    {item.position}
                  </h3>
                  {item.isCurrent && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <T k="expPage.activeStatus" fallback="Current Role" />
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                  <span className="font-semibold text-rose-600 dark:text-rose-400">
                    {item.institution}
                  </span>
                  <span className="text-zinc-400">·</span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {getEmploymentLabel(item.employmentType, t)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                <Calendar className="w-3.5 h-3.5 text-rose-500/70 shrink-0" />
                <span>{startFormatted} — {endFormatted}</span>
                {duration && <span className="font-sans text-[11px] text-zinc-400">({duration})</span>}
              </div>

              {item.location && (
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 pt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500/80 shrink-0" />
                  <span>{item.location}</span>
                </div>
              )}
            </div>

            {/* Right Column: Description & Responsibilities (8 cols) */}
            <div className="lg:col-span-8 flex flex-col justify-between h-full space-y-4">
              {item.description ? (
                <div>
                  <div
                    className={`prose dark:prose-invert max-w-none text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans transition-all duration-300 ${
                      isExpanded ? "line-clamp-none" : "line-clamp-3"
                    }`}
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.description) }}
                  />

                  {item.description.length > 180 && (
                    <button
                      type="button"
                      onClick={() => toggleCard(item.id)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer group/btn"
                    >
                      <span>
                        {isExpanded
                          ? t.expPage.hideDetails
                          : t.expPage.viewDetails}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-xs text-zinc-400 italic">
                  {language === "id"
                    ? "Tidak ada ringkasan detail."
                    : "No detailed summary provided."}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Compact Column Layout (Default)
  return (
    <div key={item.id} className="relative pl-12 sm:pl-14 group">
      {/* Node */}
      <div
        ref={getDotRef(idx)}
        className="absolute left-5 -translate-x-1/2 top-6 w-5 h-5 flex items-center justify-center pointer-events-none z-10"
      >
        <div className="w-3.5 h-3.5 rounded-full bg-white dark:bg-[#121217] border-2 border-rose-500 shadow-sm shadow-rose-500/25 ring-4 ring-rose-500/10 group-hover:scale-125 transition-transform duration-200" />
      </div>

      {/* Card */}
      <div className="p-6 rounded-2xl bg-white/85 dark:bg-[#16161c]/80 backdrop-blur-md border border-zinc-200/90 dark:border-white/[0.08] shadow-xs hover:border-rose-500/40 hover:shadow-lg dark:hover:shadow-rose-950/20 transition-all duration-300">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-geist text-lg font-bold text-zinc-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                {item.position}
              </h3>
              {item.isCurrent && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <T k="expPage.activeStatus" fallback="Current Role" />
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300">
              <span className="font-semibold text-rose-600 dark:text-rose-400">
                {item.institution}
              </span>
              <span className="text-zinc-400">·</span>
              <span className="text-zinc-500 dark:text-zinc-400">
                {getEmploymentLabel(item.employmentType, t)}
              </span>
            </div>
          </div>

          <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 shrink-0">
            <Calendar className="w-3.5 h-3.5 text-rose-500/70 shrink-0" />
            <span>{startFormatted} — {endFormatted}</span>
          </div>
        </div>

        {/* Location & Duration Badges */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 mb-4 pb-3 border-b border-zinc-100 dark:border-white/5">
          {item.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-500/80" />
              <span>{item.location}</span>
            </div>
          )}
          {duration && (
            <div className="flex items-center gap-1 font-mono text-[11px]">
              <span>({duration})</span>
            </div>
          )}
        </div>

        {/* Narrative Description */}
        {item.description ? (
          <div>
            <div
              className={`prose dark:prose-invert max-w-none text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans transition-all duration-300 ${
                isExpanded ? "line-clamp-none" : "line-clamp-3"
              }`}
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.description) }}
            />

            {item.description.length > 180 && (
              <button
                type="button"
                onClick={() => toggleCard(item.id)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer group/btn"
              >
                <span>
                  {isExpanded
                    ? t.expPage.hideDetails
                    : t.expPage.viewDetails}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
          </div>
        ) : (
          <div className="text-xs text-zinc-400 italic">
            {language === "id"
              ? "Tidak ada ringkasan detail."
              : "No detailed summary provided."}
          </div>
        )}
      </div>
    </div>
  );
}


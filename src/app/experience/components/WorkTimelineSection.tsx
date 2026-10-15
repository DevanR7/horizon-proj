"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BriefcaseBusiness,
  Building2,
  Calendar,
  Clock,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { useLanguage, T } from "@/context/LanguageContext";
import { TimelineTrack } from "./TimelineTrack";
import {
  type ExperienceItemDTO,
  formatExperiencePeriod,
  calculateDurationText,
} from "../types";

export interface WorkTimelineSectionProps {
  workExperiences: ExperienceItemDTO[];
  expandedCards: Set<number>;
  toggleCard: (id: number) => void;
  toggleCategory: (items: ExperienceItemDTO[]) => void;
  isWide?: boolean;
}

export function WorkTimelineSection({
  workExperiences,
  expandedCards,
  toggleCard,
  toggleCategory,
  isWide = false,
}: WorkTimelineSectionProps) {
  const { language, t } = useLanguage();

  if (isWide) {
    return (
      <section className="space-y-8">
        {/* Wide Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-xs">
              <BriefcaseBusiness className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-geist text-2xl font-bold text-zinc-900 dark:text-white">
                <T k="expPage.workHeading" fallback="Professional Work History" />
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-light mt-0.5">
                <T
                  k="expPage.workSubheading"
                  fallback="Engineering roles, systems implementation, and corporate product development."
                />
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {workExperiences.length > 0 && (
              <button
                type="button"
                onClick={() => toggleCategory(workExperiences)}
                className="text-xs font-medium text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-rose-500/10 dark:bg-zinc-800/60 dark:hover:bg-rose-500/15 border border-zinc-200/60 dark:border-white/5 transition-all cursor-pointer"
              >
                {workExperiences.every((w) => expandedCards.has(w.id))
                  ? t.expPage.collapseAll
                  : t.expPage.expandAll}
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <Building2 className="w-3.5 h-3.5" />
              <span>
                {workExperiences.length} {language === "id" ? "Peran Industri" : "Roles"}
              </span>
            </span>
          </div>
        </div>

        {/* Wide Timeline Track with Traveling Light Beam */}
        <TimelineTrack accent="rose" itemsCount={workExperiences.length} expandedTrigger={expandedCards}>
          {(getDotRef) =>
            workExperiences.map((item, idx) => {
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
              const isExpanded = expandedCards.has(item.id);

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
                      <div className="lg:col-span-4 space-y-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-geist text-xl font-bold text-zinc-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                              {item.position}
                            </h3>
                            {item.isCurrent && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <T k="expPage.activeStatus" fallback="Current Role" />
                              </span>
                            )}
                          </div>
                          <div className="text-base font-semibold text-rose-600 dark:text-rose-400">
                            {item.institution}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-mono font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800/80 px-2.5 py-1 rounded-lg border border-zinc-200/60 dark:border-white/5">
                            <Calendar className="w-3.5 h-3.5 text-rose-500" />
                            {startFormatted} — {endFormatted}
                          </span>
                          {duration && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-sans text-zinc-500 dark:text-zinc-400 px-2 py-0.5 rounded bg-zinc-100/60 dark:bg-zinc-800/40">
                              <Clock className="w-3 h-3" />
                              {duration}
                            </span>
                          )}
                        </div>

                        {item.location && (
                          <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 pt-1">
                            <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{item.location}</span>
                          </div>
                        )}
                      </div>

                      {/* Right Column: Detailed Description (8 cols) */}
                      <div className="lg:col-span-8 lg:border-l lg:border-zinc-200/80 lg:dark:border-white/[0.06] lg:pl-8">
                        {item.description ? (
                          <div>
                            <button
                              type="button"
                              onClick={() => toggleCard(item.id)}
                              className="w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/[0.06] dark:hover:bg-rose-500/[0.08] border border-zinc-200/60 dark:border-white/5 transition-all cursor-pointer group/btn mb-1"
                              aria-expanded={isExpanded}
                            >
                              <span className="inline-flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                <span>{isExpanded ? t.expPage.hideDetails : t.expPage.viewDetails}</span>
                              </span>
                              <motion.div
                                animate={{ rotate: isExpanded ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                                className="text-zinc-400 group-hover/btn:text-rose-600 dark:group-hover/btn:text-rose-400"
                              >
                                <ChevronDown className="w-4 h-4" />
                              </motion.div>
                            </button>

                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  key="desc"
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                                  className="overflow-hidden"
                                >
                                  <div
                                    className="pt-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans rich-text-content"
                                    dangerouslySetInnerHTML={{ __html: item.description }}
                                  />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ) : (
                          <div className="text-xs text-zinc-400 dark:text-zinc-500 italic py-2">
                            {language === "id" ? "Tidak ada rincian capaian tambahan" : "No additional description"}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          }
        </TimelineTrack>
      </section>
    );
  }

  // Compact Layout (for "all" tab)
  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-xs">
            <BriefcaseBusiness className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-geist text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
              <T k="expPage.workHeading" fallback="Professional Work History" />
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-light mt-0.5">
              <T
                k="expPage.workSubheading"
                fallback="Engineering roles, systems implementation, and corporate product development."
              />
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {workExperiences.length > 0 && (
            <button
              type="button"
              onClick={() => toggleCategory(workExperiences)}
              className="text-[11px] font-medium text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-rose-500/10 dark:bg-zinc-800/60 dark:hover:bg-rose-500/15 border border-zinc-200/60 dark:border-white/5 transition-all cursor-pointer"
            >
              {workExperiences.every((w) => expandedCards.has(w.id))
                ? t.expPage.collapseAll
                : t.expPage.expandAll}
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            <Building2 className="w-3.5 h-3.5" />
            <span>{workExperiences.length}</span>
          </span>
        </div>
      </div>

      {/* Work Timeline Track with Traveling Light Beam */}
      <TimelineTrack accent="rose" itemsCount={workExperiences.length} expandedTrigger={expandedCards}>
        {(getDotRef) =>
          workExperiences.map((item, idx) => {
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
            const isExpanded = expandedCards.has(item.id);

            return (
              <div key={item.id} className="relative pl-12 sm:pl-14 group">
                {/* Node (Mathematically Centered, Flush Line Connection) */}
                <div
                  ref={getDotRef(idx)}
                  className="absolute left-5 -translate-x-1/2 top-6 w-5 h-5 flex items-center justify-center pointer-events-none z-10"
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-white dark:bg-[#121217] border-2 border-rose-500 shadow-sm shadow-rose-500/25 ring-4 ring-rose-500/10 group-hover:scale-125 transition-transform duration-200" />
                </div>

                {/* Card */}
                <div className="p-6 rounded-2xl bg-white/85 dark:bg-[#16161c]/80 backdrop-blur-md border border-zinc-200/90 dark:border-white/[0.08] shadow-xs hover:border-rose-500/40 hover:shadow-lg dark:hover:shadow-rose-950/20 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-geist text-lg font-bold text-zinc-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                          {item.position}
                        </h3>
                        {item.isCurrent && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <T k="expPage.activeStatus" fallback="Current Role" />
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                        {item.institution}
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-col sm:items-end gap-1 shrink-0">
                      <div className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800/80 px-2 py-0.5 rounded-lg border border-zinc-200/60 dark:border-white/5">
                        <Calendar className="w-3.5 h-3.5 text-rose-500" />
                        <span>
                          {startFormatted} — {endFormatted}
                        </span>
                      </div>
                      {duration && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-sans text-zinc-500 dark:text-zinc-400 px-2 py-0.5 rounded bg-zinc-100/60 dark:bg-zinc-800/40">
                          <Clock className="w-3 h-3" />
                          {duration}
                        </span>
                      )}
                    </div>
                  </div>

                  {item.location && (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mb-3 pt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{item.location}</span>
                    </div>
                  )}

                  {item.description && (
                    <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => toggleCard(item.id)}
                        className="w-full flex items-center justify-between py-1.5 px-2.5 -mx-1 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/[0.06] dark:hover:bg-rose-500/[0.08] transition-all cursor-pointer group/btn"
                        aria-expanded={isExpanded}
                      >
                        <span className="inline-flex items-center gap-1.5 font-sans">
                          <span>{isExpanded ? t.expPage.hideDetails : t.expPage.viewDetails}</span>
                        </span>
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                          className="text-zinc-400 group-hover/btn:text-rose-600 dark:group-hover/btn:text-rose-400"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </motion.div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            key="desc"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div
                              className="pt-3 pb-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans rich-text-content"
                              dangerouslySetInnerHTML={{ __html: item.description }}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        }
      </TimelineTrack>
    </div>
  );
}

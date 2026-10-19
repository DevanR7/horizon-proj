"use client";

import React, { useState, useMemo } from "react";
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

function getEmploymentBadge(type?: string | null, t?: any) {
  if (type === "INTERNSHIP") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        {t?.expPage?.badgeInternship || "Magang / PKL"}
      </span>
    );
  }
  if (type === "CONTRACT") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30">
        {t?.expPage?.badgeContract || "Kontrak"}
      </span>
    );
  }
  if (type === "FREELANCE") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/30">
        {t?.expPage?.badgeFreelance || "Freelance"}
      </span>
    );
  }
  if (type === "PART_TIME") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30">
        {t?.expPage?.badgePartTime || "Part-time"}
      </span>
    );
  }
  // Default: FULL_TIME
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-white/10">
      {t?.expPage?.badgeFullTime || "Full-time"}
    </span>
  );
}

export function WorkTimelineSection({
  workExperiences,
  expandedCards,
  toggleCard,
  toggleCategory,
  isWide = false,
}: WorkTimelineSectionProps) {
  const { language, t } = useLanguage();
  const [roleFilter, setRoleFilter] = useState<"ALL" | "FULL_TIME" | "INTERNSHIP" | "OTHER">("ALL");

  const internshipCount = useMemo(
    () => workExperiences.filter((w) => w.employmentType === "INTERNSHIP").length,
    [workExperiences]
  );
  const fullTimeCount = useMemo(
    () => workExperiences.filter((w) => !w.employmentType || w.employmentType === "FULL_TIME").length,
    [workExperiences]
  );
  const otherCount = useMemo(
    () =>
      workExperiences.filter(
        (w) =>
          w.employmentType === "CONTRACT" ||
          w.employmentType === "FREELANCE" ||
          w.employmentType === "PART_TIME"
      ).length,
    [workExperiences]
  );

  const displayedExperiences = useMemo(() => {
    if (roleFilter === "INTERNSHIP") {
      return workExperiences.filter((w) => w.employmentType === "INTERNSHIP");
    }
    if (roleFilter === "FULL_TIME") {
      return workExperiences.filter((w) => !w.employmentType || w.employmentType === "FULL_TIME");
    }
    if (roleFilter === "OTHER") {
      return workExperiences.filter(
        (w) =>
          w.employmentType === "CONTRACT" ||
          w.employmentType === "FREELANCE" ||
          w.employmentType === "PART_TIME"
      );
    }
    return workExperiences;
  }, [workExperiences, roleFilter]);

  if (isWide) {
    return (
      <section className="space-y-8">
        {/* Wide Header */}
        <div className="flex flex-col gap-4 pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
          <div className="flex items-center justify-between">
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
              {displayedExperiences.length > 0 && (
                <button
                  type="button"
                  onClick={() => toggleCategory(displayedExperiences)}
                  className="text-xs font-medium text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-rose-500/10 dark:bg-zinc-800/60 dark:hover:bg-rose-500/15 border border-zinc-200/60 dark:border-white/5 transition-all cursor-pointer"
                >
                  {displayedExperiences.every((w) => expandedCards.has(w.id))
                    ? t.expPage.collapseAll
                    : t.expPage.expandAll}
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                <Building2 className="w-3.5 h-3.5" />
                <span>
                  {displayedExperiences.length} {language === "id" ? "Peran" : "Roles"}
                </span>
              </span>
            </div>
          </div>

          {/* Sub-Filter Pills (if internships or other roles exist) */}
          {(internshipCount > 0 || otherCount > 0) && (
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-100/80 dark:bg-white/[0.04] border border-zinc-200/60 dark:border-white/5 w-fit flex-wrap">
              <button
                type="button"
                onClick={() => setRoleFilter("ALL")}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  roleFilter === "ALL"
                    ? "bg-white dark:bg-[#1f1f24] text-zinc-900 dark:text-white shadow-xs font-semibold"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {t.expPage.filterAllRoles} ({workExperiences.length})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter("FULL_TIME")}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                  roleFilter === "FULL_TIME"
                    ? "bg-white dark:bg-[#1f1f24] text-zinc-900 dark:text-white shadow-xs font-semibold"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {t.expPage.filterFullTime} ({fullTimeCount})
              </button>
              {internshipCount > 0 && (
                <button
                  type="button"
                  onClick={() => setRoleFilter("INTERNSHIP")}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                    roleFilter === "INTERNSHIP"
                      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs font-semibold"
                      : "text-zinc-500 hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {t.expPage.filterInternship} ({internshipCount})
                </button>
              )}
              {otherCount > 0 && (
                <button
                  type="button"
                  onClick={() => setRoleFilter("OTHER")}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                    roleFilter === "OTHER"
                      ? "bg-white dark:bg-[#1f1f24] text-zinc-900 dark:text-white shadow-xs font-semibold"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {t.expPage.filterContractFreelance} ({otherCount})
                </button>
              )}
            </div>
          )}
        </div>

        {/* Wide Timeline Track with Traveling Light Beam */}
        {displayedExperiences.length === 0 ? (
          <div className="py-12 text-center text-zinc-500 dark:text-zinc-400 text-xs">
            {language === "id"
              ? "Tidak ada riwayat peran kerja pada kategori filter ini."
              : "No work roles recorded under this specific filter."}
          </div>
        ) : (
          <TimelineTrack accent="rose" itemsCount={displayedExperiences.length} expandedTrigger={expandedCards}>
            {(getDotRef) =>
              displayedExperiences.map((item, idx) => {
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
                              {getEmploymentBadge(item.employmentType, t)}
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

                        {/* Right Column: Description & Responsibilities (8 cols) */}
                        <div className="lg:col-span-8 flex flex-col justify-between h-full space-y-4">
                          {item.description ? (
                            <div>
                              <div
                                className={`prose dark:prose-invert max-w-none text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans transition-all duration-300 ${
                                  isExpanded ? "line-clamp-none" : "line-clamp-3"
                                }`}
                                dangerouslySetInnerHTML={{ __html: item.description }}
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
              })
            }
          </TimelineTrack>
        )}
      </section>
    );
  }

  // Compact Layout (for "all" tab)
  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col gap-3 pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
        <div className="flex items-center justify-between gap-3">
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
            {displayedExperiences.length > 0 && (
              <button
                type="button"
                onClick={() => toggleCategory(displayedExperiences)}
                className="text-[11px] font-medium text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-rose-500/10 dark:bg-zinc-800/60 dark:hover:bg-rose-500/15 border border-zinc-200/60 dark:border-white/5 transition-all cursor-pointer"
              >
                {displayedExperiences.every((w) => expandedCards.has(w.id))
                  ? t.expPage.collapseAll
                  : t.expPage.expandAll}
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <Building2 className="w-3.5 h-3.5" />
              <span>{displayedExperiences.length}</span>
            </span>
          </div>
        </div>

        {/* Compact Sub-Filter Pills */}
        {(internshipCount > 0 || otherCount > 0) && (
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-100/80 dark:bg-white/[0.04] border border-zinc-200/60 dark:border-white/5 w-fit flex-wrap">
            <button
              type="button"
              onClick={() => setRoleFilter("ALL")}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                roleFilter === "ALL"
                  ? "bg-white dark:bg-[#1f1f24] text-zinc-900 dark:text-white shadow-xs font-semibold"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              {t.expPage.filterAllRoles} ({workExperiences.length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter("FULL_TIME")}
              className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                roleFilter === "FULL_TIME"
                  ? "bg-white dark:bg-[#1f1f24] text-zinc-900 dark:text-white shadow-xs font-semibold"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              {t.expPage.filterFullTime} ({fullTimeCount})
            </button>
            {internshipCount > 0 && (
              <button
                type="button"
                onClick={() => setRoleFilter("INTERNSHIP")}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
                  roleFilter === "INTERNSHIP"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs font-semibold"
                    : "text-zinc-500 hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                {t.expPage.filterInternship} ({internshipCount})
              </button>
            )}
            {otherCount > 0 && (
              <button
                type="button"
                onClick={() => setRoleFilter("OTHER")}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  roleFilter === "OTHER"
                    ? "bg-white dark:bg-[#1f1f24] text-zinc-900 dark:text-white shadow-xs font-semibold"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {t.expPage.filterContractFreelance} ({otherCount})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Work Timeline Track with Traveling Light Beam */}
      {displayedExperiences.length === 0 ? (
        <div className="py-8 text-center text-zinc-500 dark:text-zinc-400 text-xs">
          {language === "id"
            ? "Tidak ada riwayat peran kerja pada kategori filter ini."
            : "No work roles recorded under this specific filter."}
        </div>
      ) : (
        <TimelineTrack accent="rose" itemsCount={displayedExperiences.length} expandedTrigger={expandedCards}>
          {(getDotRef) =>
            displayedExperiences.map((item, idx) => {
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
                          {getEmploymentBadge(item.employmentType, t)}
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

                    {item.description ? (
                      <div className="mt-2">
                        <div
                          className={`prose dark:prose-invert max-w-none text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans transition-all duration-300 ${
                            isExpanded ? "line-clamp-none" : "line-clamp-2"
                          }`}
                          dangerouslySetInnerHTML={{ __html: item.description }}
                        />

                        {item.description.length > 140 && (
                          <button
                            type="button"
                            onClick={() => toggleCard(item.id)}
                            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer group/btn"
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
                    ) : null}
                  </div>
                </div>
              );
            })
          }
        </TimelineTrack>
      )}
    </div>
  );
}

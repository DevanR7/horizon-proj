"use client";

import React, { useState, useMemo } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { useLanguage, T } from "@/context/LanguageContext";
import { TimelineTrack } from "./TimelineTrack";
import { type ExperienceItemDTO } from "../types";
import { WorkTimelineCard } from "./WorkTimelineCard";

export interface WorkTimelineSectionProps {
  workExperiences: ExperienceItemDTO[];
  expandedCards: Set<number>;
  toggleCard: (id: number) => void;
  toggleCategory: (items: ExperienceItemDTO[]) => void;
  isWide?: boolean;
}

export function getEmploymentLabel(type?: string | null, t?: any) {
  if (type === "INTERNSHIP") return t?.expPage?.badgeInternship || "Magang / PKL";
  if (type === "CONTRACT") return t?.expPage?.badgeContract || "Kontrak";
  if (type === "FREELANCE") return t?.expPage?.badgeFreelance || "Freelance";
  if (type === "PART_TIME") return t?.expPage?.badgePartTime || "Part-time";
  return t?.expPage?.badgeFullTime || "Full-time";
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
            </div>
          </div>

          {/* Sub-Filter Pills */}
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
                {t.expPage.filterAllRoles}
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
                {t.expPage.filterFullTime}
              </button>
              {internshipCount > 0 && (
                <button
                  type="button"
                  onClick={() => setRoleFilter("INTERNSHIP")}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                    roleFilter === "INTERNSHIP"
                      ? "bg-white dark:bg-[#1f1f24] text-zinc-900 dark:text-white shadow-xs font-semibold"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {t.expPage.filterInternship}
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
                  {t.expPage.filterContractFreelance}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Wide Timeline Track */}
        {displayedExperiences.length === 0 ? (
          <div className="py-12 text-center text-zinc-500 dark:text-zinc-400 text-xs">
            {language === "id"
              ? "Tidak ada riwayat peran kerja pada kategori filter ini."
              : "No work roles recorded under this specific filter."}
          </div>
        ) : (
          <TimelineTrack accent="rose" itemsCount={displayedExperiences.length} expandedTrigger={expandedCards}>
            {(getDotRef) =>
              displayedExperiences.map((item, idx) => (
                <WorkTimelineCard
                  key={item.id}
                  item={item}
                  idx={idx}
                  getDotRef={getDotRef}
                  isExpanded={expandedCards.has(item.id)}
                  toggleCard={toggleCard}
                  isWide={true}
                />
              ))
            }
          </TimelineTrack>
        )}
      </section>
    );
  }

  // Compact Column Layout (Default)
  return (
    <div className="space-y-6">
      {/* Category Header */}
      <div className="flex flex-col gap-3 pb-3 border-b border-zinc-200/80 dark:border-white/[0.08]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-xs">
              <BriefcaseBusiness className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-geist text-xl font-bold text-zinc-900 dark:text-white">
                <T k="expPage.workHeading" fallback="Professional Work History" />
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-light">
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
                className="text-xs font-medium text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-rose-500/10 dark:bg-zinc-800/60 dark:hover:bg-rose-500/15 border border-zinc-200/60 dark:border-white/5 transition-all cursor-pointer"
              >
                {displayedExperiences.every((w) => expandedCards.has(w.id))
                  ? t.expPage.collapseAll
                  : t.expPage.expandAll}
              </button>
            )}
          </div>
        </div>

        {/* Sub-Filter Pills */}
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
              {t.expPage.filterAllRoles}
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
              {t.expPage.filterFullTime}
            </button>
            {internshipCount > 0 && (
              <button
                type="button"
                onClick={() => setRoleFilter("INTERNSHIP")}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  roleFilter === "INTERNSHIP"
                    ? "bg-white dark:bg-[#1f1f24] text-zinc-900 dark:text-white shadow-xs font-semibold"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {t.expPage.filterInternship}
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
                {t.expPage.filterContractFreelance}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Work Timeline Track */}
      {displayedExperiences.length === 0 ? (
        <div className="py-8 text-center text-zinc-500 dark:text-zinc-400 text-xs">
          {language === "id"
            ? "Tidak ada riwayat peran kerja pada kategori filter ini."
            : "No work roles recorded under this specific filter."}
        </div>
      ) : (
        <TimelineTrack accent="rose" itemsCount={displayedExperiences.length} expandedTrigger={expandedCards}>
          {(getDotRef) =>
            displayedExperiences.map((item, idx) => (
              <WorkTimelineCard
                key={item.id}
                item={item}
                idx={idx}
                getDotRef={getDotRef}
                isExpanded={expandedCards.has(item.id)}
                toggleCard={toggleCard}
                isWide={false}
              />
            ))
          }
        </TimelineTrack>
      )}
    </div>
  );
}

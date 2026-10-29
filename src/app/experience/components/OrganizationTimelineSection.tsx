"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Users, ChevronDown } from "lucide-react";
import { useLanguage, T } from "@/context/LanguageContext";
import { sanitizeHtml } from "@/lib/sanitize";
import { TimelineTrack } from "./TimelineTrack";
import {
  type ExperienceItemDTO,
  formatExperiencePeriod,
} from "../types";

export interface OrganizationTimelineSectionProps {
  organizationExperiences: ExperienceItemDTO[];
  expandedCards: Set<number>;
  toggleCard: (id: number) => void;
  isWide?: boolean;
}

export function OrganizationTimelineSection({
  organizationExperiences,
  expandedCards,
  toggleCard,
  isWide = false,
}: OrganizationTimelineSectionProps) {
  const { language, t } = useLanguage();

  if (organizationExperiences.length === 0) return null;

  if (isWide) {
    return (
      <section className="space-y-8">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-xs">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-geist text-2xl font-bold text-zinc-900 dark:text-white">
                <T k="expPage.orgHeading" fallback="Organization & Leadership" />
              </h2>
            </div>
          </div>
        </div>

        {/* Wide Organization Timeline Track with Traveling Light Beam */}
        <TimelineTrack accent="amber" itemsCount={organizationExperiences.length} expandedTrigger={expandedCards}>
          {(getDotRef) =>
            organizationExperiences.map((org, idx) => {
              const { startFormatted, endFormatted } = formatExperiencePeriod(
                org.startDate,
                org.endDate,
                org.isCurrent,
                language,
                "ORGANIZATION"
              );
              const isExpanded = expandedCards.has(org.id);

              return (
                <div key={org.id} className="relative pl-12 sm:pl-16 group">
                  {/* Node (Mathematically Centered, Flush Line Connection) */}
                  <div
                    ref={getDotRef(idx)}
                    className="absolute left-5 -translate-x-1/2 top-7 w-5 h-5 flex items-center justify-center pointer-events-none z-10"
                  >
                    <div className="w-3.5 h-3.5 rounded-full bg-white dark:bg-[#121217] border-2 border-amber-500 shadow-sm shadow-amber-500/25 ring-4 ring-amber-500/10 group-hover:scale-125 transition-transform duration-200" />
                  </div>

                  <div className="p-6 sm:p-8 rounded-2xl bg-white/85 dark:bg-[#16161c]/80 backdrop-blur-md border border-zinc-200/90 dark:border-white/[0.08] shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-geist text-xl font-bold text-zinc-900 dark:text-white">
                        {org.position}
                      </h3>
                      <span className="text-xs font-mono text-zinc-500">
                        {startFormatted} — {endFormatted}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-amber-600 dark:text-amber-400 mb-3">
                      {org.institution}
                    </div>
                    {org.description && (
                      <div className="pt-2 border-t border-zinc-100 dark:border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => toggleCard(org.id)}
                          className="w-full flex items-center justify-between py-1.5 px-3 rounded-lg text-xs font-medium text-zinc-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-500/[0.06] transition-all cursor-pointer group/btn"
                          aria-expanded={isExpanded}
                        >
                          <span>{isExpanded ? t.expPage.hideDetails : t.expPage.viewDetails}</span>
                          <motion.div
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                            className="text-zinc-400 group-hover/btn:text-amber-600 dark:group-hover/btn:text-amber-400"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </motion.div>
                        </button>
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              key="desc"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div
                                className="pt-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans rich-text-content"
                                dangerouslySetInnerHTML={{ __html: sanitizeHtml(org.description) }}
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
      </section>
    );
  }

  // Compact Grid Layout (for "all" tab)
  return (
    <div className="pt-10 border-t border-zinc-200/80 dark:border-white/[0.08]">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-geist text-xl font-bold text-zinc-900 dark:text-white">
            <T k="expPage.orgHeading" fallback="Organization & Leadership" />
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {organizationExperiences.map((org) => {
          const isExpanded = expandedCards.has(org.id);
          return (
            <div
              key={org.id}
              className="p-6 rounded-2xl bg-white/80 dark:bg-zinc-900/50 border border-zinc-200/80 dark:border-white/[0.08]"
            >
              <h3 className="font-geist text-base font-semibold text-zinc-900 dark:text-white mb-1">
                {org.position}
              </h3>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 block mb-2">
                {org.institution}
              </span>
              {org.description && (
                <div className="pt-2 border-t border-zinc-100 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => toggleCard(org.id)}
                    className="w-full flex items-center justify-between py-1 px-2 -mx-1 rounded-lg text-xs font-medium text-zinc-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-500/[0.06] transition-all cursor-pointer group/btn"
                    aria-expanded={isExpanded}
                  >
                    <span>{isExpanded ? t.expPage.hideDetails : t.expPage.viewDetails}</span>
                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-zinc-400 group-hover/btn:text-amber-600 dark:group-hover/btn:text-amber-400"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </motion.div>
                  </button>
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        key="desc"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div
                          className="pt-2 text-xs text-zinc-600 dark:text-zinc-400 rich-text-content"
                          dangerouslySetInnerHTML={{ __html: sanitizeHtml(org.description) }}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

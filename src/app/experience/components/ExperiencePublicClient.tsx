"use client";

import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type {
  ExperienceItemDTO,
  ProfileDTO,
  ExperiencePublicClientProps,
  TabKey,
} from "../types";
import { ExperienceHeroHeader } from "./ExperienceHeroHeader";
import { ExperienceMetricsHud } from "./ExperienceMetricsHud";
import { WorkTimelineSection } from "./WorkTimelineSection";
import { EducationTimelineSection } from "./EducationTimelineSection";
import { OrganizationTimelineSection } from "./OrganizationTimelineSection";

// Re-export types for backward compatibility
export type { ExperienceItemDTO, ProfileDTO, ExperiencePublicClientProps, TabKey };

export function ExperiencePublicClient({
  workExperiences,
  educationExperiences,
  organizationExperiences,
  profile,
  header,
}: ExperiencePublicClientProps) {
  const { language, t } = useLanguage();
  const isId = language === "id";

  const defaultTag = isId ? "Linimasa & Jejak Karir" : "Track Record & Pathway";
  const defaultBadge = isId ? "Jalur Karir" : "Career Pathway";
  const defaultHeading = isId
    ? (profile?.experienceHeadingId || profile?.experienceHeading || "Pengalaman rekayasa sistem produksi & pondasi akademik yang teruji.")
    : (profile?.experienceHeading || "Production engineering & academic foundations built with discipline.");
  const defaultDesc = isId
    ? (profile?.experienceDescId || profile?.experienceDesc || "Linimasa kronologis perjalanan pengembangan perangkat lunak, arsitektur sistem, dan capaian akademik.")
    : (profile?.experienceDesc || "A chronological timeline of hands-on software development, systems architecture, and academic milestones.");

  const activeTag = isId ? (header?.tagId || header?.tag || defaultTag) : (header?.tag || defaultTag);
  const activeBadge = isId ? (header?.badgeId || header?.badge || defaultBadge) : (header?.badge || defaultBadge);
  const activeHeading = isId ? (header?.headingId || header?.heading || defaultHeading) : (header?.heading || defaultHeading);
  const activeDesc = isId ? (header?.subheadingId || header?.subheading || defaultDesc) : (header?.subheading || defaultDesc);

  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());

  const toggleCard = useCallback((id: number) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleCategory = useCallback((items: ExperienceItemDTO[]) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      const itemIds = items.map((i) => i.id);
      const allExpanded = itemIds.length > 0 && itemIds.every((id) => next.has(id));

      if (allExpanded) {
        itemIds.forEach((id) => next.delete(id));
      } else {
        itemIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }, []);

  // Calculate career span metric across all valid experiences
  const spanText = useMemo(() => {
    const allDates = [...workExperiences, ...educationExperiences]
      .map((e) => new Date(e.startDate).getFullYear())
      .filter((y) => !isNaN(y) && y > 1990);

    if (allDates.length === 0) return "2020 – Present";
    const earliestYear = Math.min(...allDates);
    const currentYear = new Date().getFullYear();
    const diff = Math.max(1, currentYear - earliestYear);

    if (language === "id") {
      return `${earliestYear} – Sekarang (${diff}+ Thn)`;
    }
    return `${earliestYear} – Present (${diff}+ Yrs)`;
  }, [workExperiences, educationExperiences, language]);

  // Determine latest or currently active production role
  const latestRole = useMemo(() => {
    const current = workExperiences.find((w) => w.isCurrent);
    if (current) return current;
    return workExperiences[0] || null;
  }, [workExperiences]);

  const hasOrganizations = organizationExperiences.length > 0;

  // Tabs configuration
  const tabs = useMemo(() => {
    const list: Array<{
      key: TabKey;
      label: string;
      badge?: number;
      icon: React.ReactNode;
      accentClass: string;
    }> = [
      {
        key: "all",
        label: t.expPage.tabAll || "Semua Timeline",
        icon: <Sparkles className="w-3.5 h-3.5" />,
        accentClass: "text-[#8f663c] dark:text-[#e9bf93]",
      },
      {
        key: "work",
        label: t.expPage.tabWork || "Pengalaman Kerja",
        badge: workExperiences.length,
        icon: <BriefcaseBusiness className="w-3.5 h-3.5" />,
        accentClass: "text-rose-600 dark:text-rose-400",
      },
      {
        key: "education",
        label: t.expPage.tabEdu || "Pendidikan",
        badge: educationExperiences.length,
        icon: <GraduationCap className="w-3.5 h-3.5" />,
        accentClass: "text-sky-600 dark:text-sky-400",
      },
    ];

    if (hasOrganizations) {
      list.push({
        key: "organization",
        label: t.expPage.tabOrg || "Organisasi",
        badge: organizationExperiences.length,
        icon: <Users className="w-3.5 h-3.5" />,
        accentClass: "text-amber-600 dark:text-amber-400",
      });
    }

    return list;
  }, [workExperiences.length, educationExperiences.length, organizationExperiences.length, hasOrganizations, t.expPage]);

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16">
      {/* ─── Hero Header & Overview ────────────────────────────── */}
      <ExperienceHeroHeader
        activeTag={activeTag}
        activeBadge={activeBadge}
        activeHeading={activeHeading}
        activeDesc={activeDesc}
        profile={profile}
      />

      {/* ─── Metric Highlights HUD (Full Width) ────────────────── */}
      <ExperienceMetricsHud
        workExperiencesCount={workExperiences.length}
        educationExperiencesCount={educationExperiences.length}
        spanText={spanText}
        latestRole={latestRole}
      />

      {/* ─── Segmented Interactive Filter Tabs ────────────────── */}
      <ScrollReveal direction="up" distance={16} delay={90}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-zinc-200/80 dark:border-white/[0.08]">
          {/* Underline Tabs Group */}
          <div className="flex items-center gap-2 sm:gap-6 overflow-x-auto max-w-full scrollbar-none -mb-px">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative inline-flex items-center gap-2 pb-3.5 pt-1 px-1 sm:px-2 text-xs sm:text-sm font-medium transition-colors shrink-0 cursor-pointer ${
                    isActive
                      ? "text-zinc-900 dark:text-white font-semibold"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 font-medium"
                  }`}
                >
                  <span className={`transition-colors ${isActive ? tab.accentClass : "opacity-60"}`}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full tabular-nums leading-none transition-colors ${
                        isActive
                          ? "bg-[#C29B72]/15 text-[#8f663c] dark:bg-[#C29B72]/20 dark:text-[#e9bf93] font-semibold"
                          : "bg-zinc-100 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="public-experience-tab-underline"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C29B72] dark:bg-[#e9bf93] rounded-full shadow-[0_0_12px_rgba(194,155,114,0.5)] z-10"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Tab Helper Text */}
          <div className="text-xs text-zinc-500 dark:text-zinc-400 font-sans hidden sm:block pb-3.5 shrink-0">
            {activeTab === "all" && (language === "id" ? "Tata letak berdampingan memisahkan kerja & pendidikan" : "Side-by-side layout separating work & education")}
            {activeTab === "work" && (language === "id" ? "Fokus penuh pada riwayat pekerjaan profesional" : "Full focused view of professional work history")}
            {activeTab === "education" && (language === "id" ? "Fokus penuh pada linimasa pendidikan & akademik" : "Full focused view of academic pathway")}
            {activeTab === "organization" && (language === "id" ? "Fokus penuh pada kepengurusan organisasi" : "Full focused view of community leadership")}
          </div>
        </div>
      </ScrollReveal>

      {/* ─── Timelines Display ─────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          className="w-full"
        >
          {/* VIEW 1: "ALL" TAB -> SIDE-BY-SIDE 2-COLUMN SPLIT LAYOUT */}
          {activeTab === "all" && (
            <div className="space-y-16">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-14 items-start">
                <WorkTimelineSection
                  workExperiences={workExperiences}
                  expandedCards={expandedCards}
                  toggleCard={toggleCard}
                  toggleCategory={toggleCategory}
                  isWide={false}
                />
                <EducationTimelineSection
                  educationExperiences={educationExperiences}
                  expandedCards={expandedCards}
                  toggleCard={toggleCard}
                  toggleCategory={toggleCategory}
                  isWide={false}
                />
              </div>

              {hasOrganizations && (
                <OrganizationTimelineSection
                  organizationExperiences={organizationExperiences}
                  expandedCards={expandedCards}
                  toggleCard={toggleCard}
                  isWide={false}
                />
              )}
            </div>
          )}

          {/* VIEW 2: "WORK" TAB (EXPANDED WIDE FOCUSED TIMELINE) */}
          {activeTab === "work" && (
            <WorkTimelineSection
              workExperiences={workExperiences}
              expandedCards={expandedCards}
              toggleCard={toggleCard}
              toggleCategory={toggleCategory}
              isWide={true}
            />
          )}

          {/* VIEW 3: "EDUCATION" TAB (EXPANDED WIDE FOCUSED TIMELINE) */}
          {activeTab === "education" && (
            <EducationTimelineSection
              educationExperiences={educationExperiences}
              expandedCards={expandedCards}
              toggleCard={toggleCard}
              toggleCategory={toggleCategory}
              isWide={true}
            />
          )}

          {/* VIEW 4: "ORGANIZATION" TAB (WIDE FOCUSED TIMELINE) */}
          {activeTab === "organization" && (
            <OrganizationTimelineSection
              organizationExperiences={organizationExperiences}
              expandedCards={expandedCards}
              toggleCard={toggleCard}
              isWide={true}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

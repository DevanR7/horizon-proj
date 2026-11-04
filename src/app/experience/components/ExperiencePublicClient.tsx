"use client";

import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";
import type {
  ExperienceItemDTO,
  ProfileDTO,
  ExperiencePublicClientProps,
  TabKey,
} from "../types";
import { ExperienceHeroHeader } from "./ExperienceHeroHeader";
import { ExperienceTimelineSection } from "./ExperienceTimelineSection";

export type { ExperienceItemDTO, ProfileDTO, ExperiencePublicClientProps, TabKey };

export function ExperiencePublicClient({
  workExperiences,
  educationExperiences,
  organizationExperiences,
  profile,
  header,
}: ExperiencePublicClientProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  // Dynamic Page Heading & Subheading from DB / PageHeader with fallback
  const defaultHeading = isId
    ? (profile?.experienceHeadingId ||
        profile?.experienceHeading ||
        header?.headingId ||
        header?.heading ||
        "Pengalaman & Riwayat")
    : (profile?.experienceHeading ||
        header?.heading ||
        "Experience & Trajectory");

  const defaultDesc = isId
    ? (profile?.experienceDescId ||
        profile?.experienceDesc ||
        header?.subheadingId ||
        header?.subheading ||
        "Rekam jejak spesifik dalam rekayasa perangkat lunak, arsitektur sistem terdistribusi, dan desain produk skala enterprise. Berfokus pada keandalan infrastruktur backend berlatensi rendah serta antarmuka berkinerja optimal dengan metrik dampak terukur.")
    : (profile?.experienceDesc ||
        header?.subheading ||
        "Specialized track record in software engineering, distributed systems architecture, and enterprise product engineering. Focused on low-latency infrastructure and high-performance user interfaces.");

  const activeHeading = isId
    ? (header?.headingId || header?.heading || defaultHeading)
    : (header?.heading || defaultHeading);

  const activeDesc = isId
    ? (header?.subheadingId || header?.subheading || defaultDesc)
    : (header?.subheading || defaultDesc);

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

  // Distinguish internships vs corporate full-time / contract work without duplicating
  const internshipExperiences = useMemo(
    () => workExperiences.filter((w) => w.employmentType === "INTERNSHIP"),
    [workExperiences]
  );

  const corporateWorkExperiences = useMemo(() => {
    return workExperiences.filter(
      (w) => !w.employmentType || w.employmentType !== "INTERNSHIP"
    );
  }, [workExperiences]);

  const hasCorporateWork = corporateWorkExperiences.length > 0;
  const hasInternships = internshipExperiences.length > 0;
  const hasOrganizations = organizationExperiences.length > 0;
  const totalCount =
    workExperiences.length +
    educationExperiences.length +
    organizationExperiences.length;

  // Calculate cumulative career span from real DB items
  const spanText = useMemo(() => {
    const allDates = [...workExperiences, ...educationExperiences]
      .map((e) => new Date(e.startDate).getFullYear())
      .filter((y) => !isNaN(y) && y > 1990);

    if (allDates.length === 0) return "01+";
    const earliestYear = Math.min(...allDates);
    const currentYear = new Date().getFullYear();
    const diff = Math.max(1, currentYear - earliestYear);
    return `${String(diff).padStart(2, "0")}+`;
  }, [workExperiences, educationExperiences]);

  // Filter tabs configured cleanly based on actual records
  const filterTabs = useMemo(() => {
    const list: Array<{
      key: TabKey;
      label: string;
      countLabel: string;
    }> = [
      {
        key: "all",
        label: isId ? "Semua" : "All",
        countLabel: `${totalCount} ${isId ? "Rekam Jejak" : "Records"}`,
      },
    ];

    if (hasCorporateWork) {
      list.push({
        key: "work",
        label: isId ? "Pengalaman Kerja" : "Work History",
        countLabel: `${corporateWorkExperiences.length} ${
          isId ? "Peran Penuh Waktu" : "Work Roles"
        }`,
      });
    }

    if (hasInternships) {
      list.push({
        key: "internship",
        label: isId ? "Magang / Riset" : "Internships",
        countLabel: `${internshipExperiences.length} ${
          isId ? "Posisi Magang" : "Internships"
        }`,
      });
    }

    if (educationExperiences.length > 0) {
      list.push({
        key: "education",
        label: isId ? "Pendidikan" : "Education",
        countLabel: `${educationExperiences.length} ${
          isId ? "Jenjang Formal" : "Formal Degrees"
        }`,
      });
    }

    if (hasOrganizations) {
      list.push({
        key: "organization",
        label: isId ? "Organisasi" : "Organizations",
        countLabel: `${organizationExperiences.length} ${
          isId ? "Posisi Organisasi" : "Leadership Roles"
        }`,
      });
    }

    return list;
  }, [
    isId,
    totalCount,
    hasCorporateWork,
    corporateWorkExperiences.length,
    hasInternships,
    internshipExperiences.length,
    educationExperiences.length,
    hasOrganizations,
    organizationExperiences.length,
  ]);

  const activeTabMeta = filterTabs.find((t) => t.key === activeTab);

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 flex flex-col font-sans">
      {/* ─── Top Editorial Header ─── */}
      <ExperienceHeroHeader
        activeHeading={activeHeading}
        activeDesc={activeDesc}
        profile={profile}
        spanText={spanText}
        workCount={workExperiences.length}
        eduCount={educationExperiences.length}
        totalCount={totalCount}
      />

      {/* ─── Interactive Category Filter Ribbon (Monochrome Editorial) ─── */}
      <section className="sticky top-16 z-30 py-3 mb-8 bg-mono-canvas/85 backdrop-blur-md border-b border-mono-border-subtle">
        <div className="flex items-center justify-between gap-4 overflow-x-auto pb-1 sm:pb-0">
          <div className="flex items-center gap-2 shrink-0">
            {filterTabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer font-sans ${
                    isActive
                      ? "bg-mono-text-primary text-mono-canvas shadow-xs font-semibold"
                      : "bg-mono-surface text-mono-text-secondary hover:text-mono-text-primary border border-mono-border-subtle hover:border-mono-border-hover"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 font-sans text-xs text-mono-text-muted shrink-0">
            <span>{isId ? "Menampilkan" : "Showing"}</span>
            <span className="font-semibold text-mono-text-primary">
              {activeTabMeta?.countLabel}
            </span>
          </div>
        </div>
      </section>

      {/* ─── Main Timeline Content Stream ─── */}
      <main className="flex flex-col gap-10 sm:gap-12" id="experience-container">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex flex-col gap-10 sm:gap-12 w-full"
          >
            {/* VIEW: ALL */}
            {activeTab === "all" && (
              <>
                {hasCorporateWork && (
                  <ExperienceTimelineSection
                    title={
                      isId
                        ? "Pengalaman Kerja Penuh Waktu"
                        : "Full-Time Work Experience"
                    }
                    items={corporateWorkExperiences}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    categoryKey="kerja"
                  />
                )}

                {hasInternships && (
                  <ExperienceTimelineSection
                    title={
                      isId
                        ? "Pengalaman Magang & Riset Teknis"
                        : "Internships & Technical Research"
                    }
                    items={internshipExperiences}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    categoryKey="intern"
                  />
                )}

                {educationExperiences.length > 0 && (
                  <ExperienceTimelineSection
                    title={
                      isId
                        ? "Riwayat Pendidikan Formal"
                        : "Formal Education History"
                    }
                    items={educationExperiences}
                    categoryKey="pendidikan"
                  />
                )}

                {hasOrganizations && (
                  <ExperienceTimelineSection
                    title={
                      isId
                        ? "Riwayat Kepemimpinan & Organisasi"
                        : "Leadership & Organizations"
                    }
                    items={organizationExperiences}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    categoryKey="organisasi"
                  />
                )}
              </>
            )}

            {/* VIEW: WORK ONLY */}
            {activeTab === "work" && hasCorporateWork && (
              <ExperienceTimelineSection
                title={
                  isId
                    ? "Pengalaman Kerja Penuh Waktu"
                    : "Full-Time Work Experience"
                }
                items={corporateWorkExperiences}
                expandedCards={expandedCards}
                toggleCard={toggleCard}
                categoryKey="kerja"
              />
            )}

            {/* VIEW: INTERNSHIP ONLY */}
            {activeTab === "internship" && hasInternships && (
              <ExperienceTimelineSection
                title={
                  isId
                    ? "Pengalaman Magang & Riset Teknis"
                    : "Internships & Technical Research"
                }
                items={internshipExperiences}
                expandedCards={expandedCards}
                toggleCard={toggleCard}
                categoryKey="intern"
              />
            )}

            {/* VIEW: EDUCATION ONLY */}
            {activeTab === "education" && educationExperiences.length > 0 && (
              <ExperienceTimelineSection
                title={
                  isId
                    ? "Riwayat Pendidikan Formal"
                    : "Formal Education History"
                }
                items={educationExperiences}
                categoryKey="pendidikan"
              />
            )}

            {/* VIEW: ORGANIZATION ONLY */}
            {activeTab === "organization" && hasOrganizations && (
              <ExperienceTimelineSection
                title={
                  isId
                    ? "Riwayat Kepemimpinan & Organisasi"
                    : "Leadership & Organizations"
                }
                items={organizationExperiences}
                expandedCards={expandedCards}
                toggleCard={toggleCard}
                categoryKey="organisasi"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default ExperiencePublicClient;

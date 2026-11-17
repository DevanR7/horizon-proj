"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  X,
  ChevronsDown,
  ChevronsUp,
  RotateCcw,
  Sparkles,
  Layers,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type {
  ExperienceItemDTO,
  ProfileDTO,
  ExperiencePublicClientProps,
  TabKey,
} from "../types";
import { extractExperienceMetadata } from "../types";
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

  // Filter and Search States
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());

  // URL Query Parameters Synchronization (Read on mount)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab") as TabKey | null;
    const techParam = params.get("tech");
    const qParam = params.get("q");

    if (
      tabParam &&
      ["all", "work", "internship", "education", "organization"].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
    if (techParam) {
      setSelectedTech(techParam);
    }
    if (qParam) {
      setSearchQuery(qParam);
    }
  }, []);

  // Update URL search parameters non-reload when filters change
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (activeTab !== "all") params.set("tab", activeTab);
    if (selectedTech) params.set("tech", selectedTech);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    const queryString = params.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;

    window.history.replaceState(null, "", newUrl);
  }, [activeTab, selectedTech, searchQuery]);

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

  // Toggle skill filter from card or toolbar
  const handleSelectTech = useCallback((tech: string) => {
    setSelectedTech((prev) => (prev === tech ? null : tech));
  }, []);

  // Reset all filters
  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedTech(null);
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

  // Pre-calculate extracted tags for all items to speed up searches & build tech pill list
  const itemTagsMap = useMemo(() => {
    const map = new Map<number, string[]>();
    const all = [...workExperiences, ...educationExperiences, ...organizationExperiences];
    for (const item of all) {
      const { tags } = extractExperienceMetadata(item, isId);
      map.set(item.id, tags);
    }
    return map;
  }, [workExperiences, educationExperiences, organizationExperiences, isId]);

  // Aggregate popular technologies for quick filter pills
  const availableTechs = useMemo(() => {
    const counts = new Map<string, number>();
    itemTagsMap.forEach((tags) => {
      tags.forEach((tag) => {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [itemTagsMap]);

  // Matching predicate for search query and selected tech
  const matchesFilter = useCallback(
    (item: ExperienceItemDTO): boolean => {
      const tags = itemTagsMap.get(item.id) || [];

      // Check tech filter
      if (selectedTech) {
        const matchesTech =
          tags.some((t) => t.toLowerCase() === selectedTech.toLowerCase()) ||
          (item.description &&
            item.description.toLowerCase().includes(selectedTech.toLowerCase())) ||
          item.position.toLowerCase().includes(selectedTech.toLowerCase());
        if (!matchesTech) return false;
      }

      // Check keyword query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inPosition = item.position.toLowerCase().includes(q);
        const inInstitution = item.institution.toLowerCase().includes(q);
        const inLocation = item.location ? item.location.toLowerCase().includes(q) : false;
        const inDesc = item.description ? item.description.toLowerCase().includes(q) : false;
        const inTags = tags.some((t) => t.toLowerCase().includes(q));

        if (!inPosition && !inInstitution && !inLocation && !inDesc && !inTags) {
          return false;
        }
      }

      return true;
    },
    [itemTagsMap, selectedTech, searchQuery]
  );

  // Filtered collections
  const filteredCorporate = useMemo(
    () => corporateWorkExperiences.filter(matchesFilter),
    [corporateWorkExperiences, matchesFilter]
  );

  const filteredInternships = useMemo(
    () => internshipExperiences.filter(matchesFilter),
    [internshipExperiences, matchesFilter]
  );

  const filteredEducation = useMemo(
    () => educationExperiences.filter(matchesFilter),
    [educationExperiences, matchesFilter]
  );

  const filteredOrganization = useMemo(
    () => organizationExperiences.filter(matchesFilter),
    [organizationExperiences, matchesFilter]
  );

  const hasCorporateWork = filteredCorporate.length > 0;
  const hasInternships = filteredInternships.length > 0;
  const hasEducation = filteredEducation.length > 0;
  const hasOrganizations = filteredOrganization.length > 0;

  const totalFilteredCount =
    filteredCorporate.length +
    filteredInternships.length +
    filteredEducation.length +
    filteredOrganization.length;

  const rawTotalCount =
    workExperiences.length +
    educationExperiences.length +
    organizationExperiences.length;

  // Visible items in current active tab for "Expand All" / "Collapse All" logic
  const currentVisibleItems = useMemo(() => {
    switch (activeTab) {
      case "work":
        return filteredCorporate;
      case "internship":
        return filteredInternships;
      case "education":
        return filteredEducation;
      case "organization":
        return filteredOrganization;
      case "all":
      default:
        return [
          ...filteredCorporate,
          ...filteredInternships,
          ...filteredEducation,
          ...filteredOrganization,
        ];
    }
  }, [
    activeTab,
    filteredCorporate,
    filteredInternships,
    filteredEducation,
    filteredOrganization,
  ]);

  const currentVisibleIds = useMemo(
    () => currentVisibleItems.map((i) => i.id),
    [currentVisibleItems]
  );

  const isAllExpanded =
    currentVisibleIds.length > 0 &&
    currentVisibleIds.every((id) => expandedCards.has(id));

  const handleToggleExpandAll = useCallback(() => {
    if (isAllExpanded) {
      setExpandedCards((prev) => {
        const next = new Set(prev);
        currentVisibleIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setExpandedCards((prev) => {
        const next = new Set(prev);
        currentVisibleIds.forEach((id) => next.add(id));
        return next;
      });
    }
  }, [isAllExpanded, currentVisibleIds]);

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

  // Filter tabs configured with live filtered counts
  const filterTabs = useMemo(() => {
    const list: Array<{
      key: TabKey;
      label: string;
      count: number;
    }> = [
      {
        key: "all",
        label: isId ? "Semua" : "All",
        count: totalFilteredCount,
      },
    ];

    if (corporateWorkExperiences.length > 0) {
      list.push({
        key: "work",
        label: isId ? "Pengalaman Kerja" : "Work History",
        count: filteredCorporate.length,
      });
    }

    if (internshipExperiences.length > 0) {
      list.push({
        key: "internship",
        label: isId ? "Magang / Riset" : "Internships",
        count: filteredInternships.length,
      });
    }

    if (educationExperiences.length > 0) {
      list.push({
        key: "education",
        label: isId ? "Pendidikan" : "Education",
        count: filteredEducation.length,
      });
    }

    if (organizationExperiences.length > 0) {
      list.push({
        key: "organization",
        label: isId ? "Organisasi" : "Organizations",
        count: filteredOrganization.length,
      });
    }

    return list;
  }, [
    isId,
    totalFilteredCount,
    corporateWorkExperiences.length,
    filteredCorporate.length,
    internshipExperiences.length,
    filteredInternships.length,
    educationExperiences.length,
    filteredEducation.length,
    organizationExperiences.length,
    filteredOrganization.length,
  ]);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedTech);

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
        totalCount={rawTotalCount}
      />

      {/* ─── Interactive Filter Ribbon & Search Bar (Monochrome Editorial) ─── */}
      <section className="sticky top-16 z-30 py-3 mb-8 bg-mono-canvas/85 backdrop-blur-md border-b border-mono-border-subtle flex flex-col gap-3">
        {/* Top Control Bar: Category Tabs & Expand All */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label={isId ? "Filter kategori riwayat" : "Filter trajectory category"}
            className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
          >
            {filterTabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer font-sans shrink-0 min-h-[36px] flex items-center gap-1.5 motion-reduce:transition-none ${
                    isActive
                      ? "bg-mono-text-primary text-mono-canvas shadow-xs font-semibold"
                      : "bg-mono-surface text-mono-text-secondary hover:text-mono-text-primary border border-mono-border-subtle hover:border-mono-border-hover"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-sans font-semibold ${
                      isActive
                        ? "bg-mono-canvas/20 text-mono-canvas"
                        : "bg-mono-surface-muted text-mono-text-muted"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Action: Expand / Collapse All */}
          {currentVisibleItems.length > 0 && (
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={handleToggleExpandAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-mono-surface hover:bg-mono-surface-muted text-mono-text-secondary hover:text-mono-text-primary border border-mono-border-subtle hover:border-mono-border-hover transition-colors cursor-pointer min-h-[36px] font-sans motion-reduce:transition-none"
                aria-label={
                  isAllExpanded
                    ? isId
                      ? "Ciutkan semua deskripsi kartu"
                      : "Collapse all card descriptions"
                    : isId
                    ? "Buka semua deskripsi kartu"
                    : "Expand all card descriptions"
                }
              >
                {isAllExpanded ? (
                  <>
                    <ChevronsUp className="w-3.5 h-3.5" />
                    <span>{isId ? "Ciutkan Semua" : "Collapse All"}</span>
                  </>
                ) : (
                  <>
                    <ChevronsDown className="w-3.5 h-3.5" />
                    <span>{isId ? "Buka Semua" : "Expand All"}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Bottom Control Bar: Search Input & Popular Tech Badges */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 pt-1">
          {/* Search Input Bar */}
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-mono-text-muted pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isId
                  ? "Cari posisi, institusi, atau keahlian..."
                  : "Search position, company, or skills..."
              }
              aria-label={
                isId
                  ? "Cari riwayat pengalaman dan rekam jejak"
                  : "Search trajectory records"
              }
              className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-mono-surface border border-mono-border-subtle rounded-xl text-mono-text-primary placeholder:text-mono-text-muted focus:outline-none focus:ring-1 focus:ring-mono-accent focus:border-mono-accent transition-colors font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={isId ? "Hapus pencarian" : "Clear search"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-mono-text-muted hover:text-mono-text-primary hover:bg-mono-surface-muted transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Skill Filter Pills */}
          {availableTechs.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              <span className="text-[11px] font-sans text-mono-text-muted shrink-0 mr-1 hidden lg:inline">
                {isId ? "Keahlian:" : "Skills:"}
              </span>

              {availableTechs.slice(0, 8).map((tech) => {
                const isSelected =
                  selectedTech?.toLowerCase() === tech.name.toLowerCase();
                return (
                  <button
                    key={tech.name}
                    type="button"
                    onClick={() => handleSelectTech(tech.name)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium font-sans shrink-0 transition-colors cursor-pointer min-h-[32px] flex items-center gap-1 motion-reduce:transition-none ${
                      isSelected
                        ? "bg-mono-accent text-mono-canvas font-semibold shadow-xs"
                        : "bg-mono-surface text-mono-text-secondary hover:text-mono-text-primary border border-mono-border-subtle hover:border-mono-border-hover"
                    }`}
                  >
                    <span>{tech.name}</span>
                    <span
                      className={`text-[10px] opacity-70 ${
                        isSelected ? "text-mono-canvas" : "text-mono-text-muted"
                      }`}
                    >
                      ({tech.count})
                    </span>
                  </button>
                );
              })}

              {/* Reset Active Filters Button */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-2.5 py-1 rounded-lg text-xs font-sans text-mono-accent hover:underline flex items-center gap-1 shrink-0 cursor-pointer min-h-[32px]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isId ? "Reset" : "Clear"}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ─── Main Timeline Content Stream ─── */}
      <main className="flex flex-col gap-10 sm:gap-12" id="experience-container">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${selectedTech || "all"}-${searchQuery}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex flex-col gap-10 sm:gap-12 w-full"
          >
            {/* EMPTY STATE: When filters yield 0 matches */}
            {currentVisibleItems.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl bg-mono-surface border border-mono-border-subtle">
                <div className="w-12 h-12 rounded-full bg-mono-surface-muted border border-mono-border-subtle flex items-center justify-center mb-3">
                  <Search className="w-5 h-5 text-mono-text-muted" />
                </div>
                <h3 className="font-sans text-base font-bold text-mono-text-primary mb-1">
                  {isId
                    ? "Tidak ditemukan riwayat yang sesuai"
                    : "No matching trajectory records found"}
                </h3>
                <p className="font-sans text-xs sm:text-sm text-mono-text-secondary max-w-md mb-5 leading-relaxed">
                  {searchQuery || selectedTech
                    ? isId
                      ? `Tidak ada rekam jejak untuk kriteria "${searchQuery || selectedTech}". Coba gunakan kata kunci lain.`
                      : `No records matched "${searchQuery || selectedTech}". Try adjusting your keywords or clearing the filter.`
                    : isId
                    ? "Belum ada rekam jejak yang tercatat pada kategori ini."
                    : "No records found in this category yet."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-mono-text-primary text-mono-canvas hover:opacity-90 transition-opacity cursor-pointer min-h-[40px] font-sans"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isId ? "Reset Semua Filter" : "Reset All Filters"}</span>
                  </button>
                )}
              </div>
            )}

            {/* VIEW: ALL */}
            {activeTab === "all" && currentVisibleItems.length > 0 && (
              <>
                {hasCorporateWork && (
                  <ExperienceTimelineSection
                    title={
                      isId
                        ? "Pengalaman Kerja Penuh Waktu"
                        : "Full-Time Work Experience"
                    }
                    items={filteredCorporate}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    onSelectTech={handleSelectTech}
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
                    items={filteredInternships}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    onSelectTech={handleSelectTech}
                    categoryKey="intern"
                  />
                )}

                {hasEducation && (
                  <ExperienceTimelineSection
                    title={
                      isId
                        ? "Riwayat Pendidikan Formal"
                        : "Formal Education History"
                    }
                    items={filteredEducation}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    onSelectTech={handleSelectTech}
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
                    items={filteredOrganization}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    onSelectTech={handleSelectTech}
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
                items={filteredCorporate}
                expandedCards={expandedCards}
                toggleCard={toggleCard}
                onSelectTech={handleSelectTech}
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
                items={filteredInternships}
                expandedCards={expandedCards}
                toggleCard={toggleCard}
                onSelectTech={handleSelectTech}
                categoryKey="intern"
              />
            )}

            {/* VIEW: EDUCATION ONLY */}
            {activeTab === "education" && hasEducation && (
              <ExperienceTimelineSection
                title={
                  isId
                    ? "Riwayat Pendidikan Formal"
                    : "Formal Education History"
                }
                items={filteredEducation}
                expandedCards={expandedCards}
                toggleCard={toggleCard}
                onSelectTech={handleSelectTech}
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
                items={filteredOrganization}
                expandedCards={expandedCards}
                toggleCard={toggleCard}
                onSelectTech={handleSelectTech}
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

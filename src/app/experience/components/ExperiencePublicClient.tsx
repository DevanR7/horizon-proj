"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import {
  Search,
  X,
  ChevronsDown,
  ChevronsUp,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  Check,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { PublicSearchBar } from "@/components/portfolio/ui";
import type {
  ExperienceItemDTO,
  ProfileDTO,
  ExperiencePublicClientProps,
  TabKey,
  EngagementFilter,
  ActivityCategoryKey,
} from "../types";
import {
  extractExperienceMetadata,
  ACTIVITY_CATEGORY_ORDER,
  ACTIVITY_CATEGORY_META,
  getOrganizationCategoryKey,
} from "../types";
import { ExperienceHeroHeader } from "./ExperienceHeroHeader";
import { ExperienceTimelineSection } from "./ExperienceTimelineSection";

export type { ExperienceItemDTO, ProfileDTO, ExperiencePublicClientProps, TabKey, EngagementFilter };

export function ExperiencePublicClient({
  workExperiences,
  educationExperiences,
  organizationExperiences,
  profile,
  header,
}: ExperiencePublicClientProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const prefersReduced = useReducedMotion();

  const defaultTag = isId ? "Rekam Jejak & Fondasi" : "Track Record & Foundations";

  const defaultHeading = isId
    ? (profile?.experienceHeadingId ||
        profile?.experienceHeading ||
        header?.headingId ||
        header?.heading ||
        "Dari fondasi multimedia dan robotika menuju rekayasa sistem ERP produksi.")
    : (profile?.experienceHeading ||
        header?.heading ||
        "From multimedia craft and robotics to production ERP engineering.");

  const defaultDesc = isId
    ? (profile?.experienceDescId ||
        profile?.experienceDesc ||
        header?.subheadingId ||
        header?.subheading ||
        "Rekam jejak kronologis pengembangan web full-stack, digitalisasi alur kerja bisnis, pencapaian akademik Cum Laude (IPK 3,93), serta kepemimpinan organisasi mahasiswa.")
    : (profile?.experienceDesc ||
        header?.subheading ||
        "A chronological record of full-stack web engineering, enterprise workflow digitalization, Cum Laude academic honors in Information Systems, and student leadership.");

  const activeTag = isId
    ? (header?.tagId || header?.tag || defaultTag)
    : (header?.tag || defaultTag);

  const activeHeading = isId
    ? (header?.headingId || header?.heading || defaultHeading)
    : (header?.heading || defaultHeading);

  const activeDesc = isId
    ? (header?.subheadingId || header?.subheading || defaultDesc)
    : (header?.subheading || defaultDesc);

  // Filter and Search States
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [engagementFilter, setEngagementFilter] = useState<EngagementFilter>("ALL");
  const [activityCategoryFilter, setActivityCategoryFilter] = useState<"ALL" | ActivityCategoryKey>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  const hasHydratedUrlRef = useRef(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  // Close filter popover on outside click / Escape
  useEffect(() => {
    if (!filterMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setFilterMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilterMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [filterMenuOpen]);

  // URL Query Parameters Synchronization (Read on mount first before syncing writes)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab") as TabKey | null;
    const engParam = params.get("engagement")?.toUpperCase() as EngagementFilter | null;
    const techParam = params.get("tech");
    const qParam = params.get("q");

    if (
      tabParam &&
      ["all", "work", "internship", "education", "organization"].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
    if (
      engParam &&
      ["ALL", "FULL_TIME", "CONTRACT", "FREELANCE"].includes(engParam)
    ) {
      setEngagementFilter(engParam);
    }
    if (techParam) setSelectedTech(techParam);
    if (qParam) setSearchQuery(qParam);

    hasHydratedUrlRef.current = true;
  }, []);

  // Write URL parameters only after mount restoration completes
  useEffect(() => {
    if (typeof window === "undefined" || !hasHydratedUrlRef.current) return;
    const params = new URLSearchParams();
    if (activeTab !== "all") params.set("tab", activeTab);
    if (engagementFilter !== "ALL") params.set("engagement", engagementFilter.toLowerCase());
    if (selectedTech) params.set("tech", selectedTech);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    const queryString = params.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;

    window.history.replaceState(null, "", newUrl);
  }, [activeTab, engagementFilter, selectedTech, searchQuery]);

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

  const handleSelectTech = useCallback((tech: string) => {
    setSelectedTech((prev) => (prev === tech ? null : tech));
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedTech(null);
    setEngagementFilter("ALL");
    setActivityCategoryFilter("ALL");
  }, []);

  const internshipExperiences = useMemo(
    () => workExperiences.filter((w) => w.employmentType === "INTERNSHIP"),
    [workExperiences]
  );

  const corporateWorkExperiences = useMemo(
    () => workExperiences.filter((w) => !w.employmentType || w.employmentType !== "INTERNSHIP"),
    [workExperiences]
  );

  const itemTagsMap = useMemo(() => {
    const map = new Map<number, string[]>();
    const all = [...workExperiences, ...educationExperiences, ...organizationExperiences];
    for (const item of all) {
      const { tags } = extractExperienceMetadata(item, isId);
      map.set(item.id, tags);
    }
    return map;
  }, [workExperiences, educationExperiences, organizationExperiences, isId]);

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

  const matchesFilter = useCallback(
    (item: ExperienceItemDTO): boolean => {
      const tags = itemTagsMap.get(item.id) || [];

      if (engagementFilter !== "ALL" && item.type === "WORK") {
        if (engagementFilter === "FULL_TIME") {
          const isFull = !item.employmentType || item.employmentType === "FULL_TIME";
          if (!isFull) return false;
        } else if (engagementFilter === "CONTRACT") {
          const isContract =
            item.employmentType === "CONTRACT" || item.employmentType === "PART_TIME";
          if (!isContract) return false;
        } else if (engagementFilter === "FREELANCE") {
          if (item.employmentType !== "FREELANCE") return false;
        }
      }

      if (selectedTech) {
        const matchesTech =
          tags.some((t) => t.toLowerCase() === selectedTech.toLowerCase()) ||
          (item.description &&
            item.description.toLowerCase().includes(selectedTech.toLowerCase())) ||
          item.position.toLowerCase().includes(selectedTech.toLowerCase());
        if (!matchesTech) return false;
      }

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
    [itemTagsMap, selectedTech, searchQuery, engagementFilter]
  );

  const engagementOptions = useMemo(() => {
    const fullTimeCount = corporateWorkExperiences.filter(
      (w) => !w.employmentType || w.employmentType === "FULL_TIME"
    ).length;
    const contractCount = corporateWorkExperiences.filter(
      (w) => w.employmentType === "CONTRACT" || w.employmentType === "PART_TIME"
    ).length;
    const freelanceCount = corporateWorkExperiences.filter(
      (w) => w.employmentType === "FREELANCE"
    ).length;

    return [
      {
        key: "ALL" as EngagementFilter,
        label: isId ? "Semua Tipe" : "All Types",
        count: corporateWorkExperiences.length,
      },
      {
        key: "FULL_TIME" as EngagementFilter,
        label: isId ? "Penuh Waktu" : "Full-Time",
        count: fullTimeCount,
      },
      {
        key: "CONTRACT" as EngagementFilter,
        label: isId ? "Kontrak & Konsultasi" : "Contract & Advisory",
        count: contractCount,
      },
      {
        key: "FREELANCE" as EngagementFilter,
        label: isId ? "Proyek Sistem & Lepas" : "System Projects & Freelance",
        count: freelanceCount,
      },
    ];
  }, [corporateWorkExperiences, isId]);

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

  const organizationCategoryGroups = useMemo(() => {
    const buckets = new Map<ActivityCategoryKey, ExperienceItemDTO[]>();
    for (const key of ACTIVITY_CATEGORY_ORDER) {
      buckets.set(key, []);
    }
    for (const item of filteredOrganization) {
      const key = getOrganizationCategoryKey(item);
      buckets.get(key)!.push(item);
    }
    return ACTIVITY_CATEGORY_ORDER.map((key) => {
      const meta = ACTIVITY_CATEGORY_META[key];
      return {
        key,
        title: isId ? meta.titleId : meta.titleEn,
        shortLabel: isId ? meta.shortId : meta.shortEn,
        items: buckets.get(key) || [],
      };
    }).filter((group) => group.items.length > 0);
  }, [filteredOrganization, isId]);

  const visibleOrganizationGroups = useMemo(() => {
    if (activityCategoryFilter === "ALL") return organizationCategoryGroups;
    const filtered = organizationCategoryGroups.filter((g) => g.key === activityCategoryFilter);
    return filtered.length > 0 ? filtered : organizationCategoryGroups;
  }, [organizationCategoryGroups, activityCategoryFilter]);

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

  const currentVisibleItems = useMemo(() => {
    switch (activeTab) {
      case "work":
        return filteredCorporate;
      case "internship":
        return filteredInternships;
      case "education":
        return filteredEducation;
      case "organization":
        return visibleOrganizationGroups.flatMap((g) => g.items);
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
    visibleOrganizationGroups,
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

  // Calculate accurate professional span from workExperiences (fallback to education only when no work entries)
  const { spanText, spanSubtitle } = useMemo(() => {
    const source = workExperiences.length > 0 ? workExperiences : educationExperiences;
    const validStarts = source
      .map((e) => new Date(e.startDate))
      .filter((d) => !isNaN(d.getTime()) && d.getFullYear() > 1990);

    if (validStarts.length === 0) {
      return {
        spanText: "1+",
        spanSubtitle: isId ? "Tahun Pengalaman" : "Years Experience",
      };
    }

    const earliestTime = Math.min(...validStarts.map((d) => d.getTime()));
    const latestEnd = source.some((e) => e.isCurrent || !e.endDate)
      ? Date.now()
      : Math.max(
          ...source
            .map((e) => (e.endDate ? new Date(e.endDate).getTime() : earliestTime))
            .filter((t) => !isNaN(t))
        );

    const earliestYear = new Date(earliestTime).getFullYear();
    const latestYear = new Date(latestEnd).getFullYear();
    const diffYears = Math.max(1, latestYear - earliestYear);

    return {
      spanText: `${diffYears}+ ${isId ? "Thn" : "Yrs"}`,
      spanSubtitle:
        workExperiences.length > 0
          ? isId
            ? "Rentang Pengalaman Kerja"
            : "Career Trajectory Span"
          : isId
          ? "Rentang Akademik"
          : "Academic Span",
    };
  }, [workExperiences, educationExperiences, isId]);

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
        label: isId ? "Organisasi & Aktivitas" : "Organizations & Activities",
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

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedTech || engagementFilter !== "ALL"
  );

  const activeAdvancedCount =
    (engagementFilter !== "ALL" ? 1 : 0) + (selectedTech ? 1 : 0);

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 flex flex-col font-sans">
      {/* Top Editorial Header & Clean Metrics Strip */}
      <ExperienceHeroHeader
        activeTag={activeTag}
        activeHeading={activeHeading}
        activeDesc={activeDesc}
        profile={profile}
        spanText={spanText}
        spanSubtitle={spanSubtitle}
        workCount={workExperiences.length}
        eduCount={educationExperiences.length}
        totalCount={rawTotalCount}
      />

      {/* Compact Single-Tier Toolbar (Non-Sticky, Matches /projects Architecture) */}
      <div className="space-y-3 mb-8 sm:mb-10">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 pb-3 border-b border-mono-border-subtle">
          {/* Underline Category Tabs */}
          <LayoutGroup id="experience-tabs">
            <div
              role="tablist"
              aria-label={isId ? "Filter kategori riwayat" : "Filter trajectory category"}
              className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none py-0.5"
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
                    className={`relative pb-2.5 pt-1 px-2.5 sm:px-3 text-xs sm:text-sm font-geist transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-sky-600 dark:focus-visible:text-sky-400 ${
                      isActive
                        ? "text-slate-900 dark:text-white font-semibold"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 font-medium"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[11px] font-geist tabular-nums leading-none transition-colors ${
                        isActive
                          ? "bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300 font-semibold"
                          : "bg-mono-surface-muted text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {tab.count}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="experience-category-underline"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 450, damping: 35 }
                        }
                        className="absolute bottom-0 left-1.5 right-1.5 h-[2px] bg-sky-600 dark:bg-sky-400 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.35)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {/* Right Controls: Search + Combined Filter Popover + Expand All */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 w-full xl:w-auto">
            <div className="flex-1 sm:w-56 xl:w-64 min-w-[180px]">
              <PublicSearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder={
                  isId
                    ? "Cari posisi, institusi, keahlian..."
                    : "Search role, company, skills..."
                }
              />
            </div>

            {(availableTechs.length > 0 || corporateWorkExperiences.length > 0) && (
              <div ref={filterMenuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setFilterMenuOpen((prev) => !prev)}
                  aria-expanded={filterMenuOpen}
                  aria-haspopup="listbox"
                  className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-full border text-xs font-geist font-medium transition-colors cursor-pointer ${
                    activeAdvancedCount > 0
                      ? "bg-sky-500/10 border-sky-500/40 text-sky-700 dark:text-sky-300"
                      : "bg-mono-surface border-mono-border-subtle hover:border-mono-border-hover text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isId ? "Filter" : "Filters"}</span>
                  {activeAdvancedCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-geist tabular-nums leading-none">
                      {activeAdvancedCount}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                      filterMenuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {filterMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto scrollbar-thin rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-mono-border-subtle shadow-xl p-2 z-40"
                    >
                      {corporateWorkExperiences.length > 0 && (
                        <div className="mb-2">
                          <div className="px-2.5 py-1 text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {isId ? "Tipe Keterlibatan" : "Engagement"}
                          </div>
                          {engagementOptions.map((opt) => {
                            const selected = engagementFilter === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => setEngagementFilter(opt.key)}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-sans transition-colors cursor-pointer ${
                                  selected
                                    ? "bg-sky-500/12 text-sky-700 dark:text-sky-300 font-semibold"
                                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                                }`}
                              >
                                <span>{opt.label}</span>
                                <span className="flex items-center gap-1.5 font-geist tabular-nums text-[11px] opacity-75">
                                  {opt.count}
                                  {selected && <Check className="w-3.5 h-3.5" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {availableTechs.length > 0 && (
                        <div className="pt-2 border-t border-mono-border-subtle">
                          <div className="px-2.5 py-1 text-[11px] font-geist font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {isId ? "Keahlian" : "Skills"}
                          </div>
                          {availableTechs.slice(0, 12).map((tech) => {
                            const selected =
                              selectedTech?.toLowerCase() === tech.name.toLowerCase();
                            return (
                              <button
                                key={tech.name}
                                type="button"
                                onClick={() => {
                                  handleSelectTech(tech.name);
                                  setFilterMenuOpen(false);
                                }}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-sans transition-colors cursor-pointer ${
                                  selected
                                    ? "bg-sky-500/12 text-sky-700 dark:text-sky-300 font-semibold"
                                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80"
                                }`}
                              >
                                <span className="truncate">{tech.name}</span>
                                <span className="flex items-center gap-1.5 font-geist tabular-nums text-[11px] opacity-75">
                                  {tech.count}
                                  {selected && <Check className="w-3.5 h-3.5" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {currentVisibleItems.length > 0 && (
              <button
                type="button"
                onClick={handleToggleExpandAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-geist font-medium bg-mono-surface hover:bg-mono-surface-muted text-slate-700 dark:text-slate-200 border border-mono-border-subtle hover:border-mono-border-hover transition-colors cursor-pointer min-h-[42px] shrink-0"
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
                    <ChevronsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {isId ? "Ciutkan Semua" : "Collapse All"}
                    </span>
                  </>
                ) : (
                  <>
                    <ChevronsDown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {isId ? "Buka Semua" : "Expand All"}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Active Filter Feedback Pill Strip */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2 rounded-2xl bg-mono-surface border border-mono-border-subtle text-xs text-slate-700 dark:text-slate-300">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-geist tabular-nums text-slate-600 dark:text-slate-400">
                {isId
                  ? `Menampilkan ${totalFilteredCount} dari ${rawTotalCount} riwayat`
                  : `Showing ${totalFilteredCount} of ${rawTotalCount} entries`}
              </span>

              {engagementFilter !== "ALL" && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-mono-surface-muted border border-mono-border-subtle text-xs font-geist font-medium">
                  <span>
                    {engagementOptions.find((o) => o.key === engagementFilter)?.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEngagementFilter("ALL")}
                    aria-label={isId ? "Hapus filter keterlibatan" : "Remove engagement filter"}
                    className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedTech && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/25 text-xs font-geist text-sky-700 dark:text-sky-300">
                  <span>{selectedTech}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedTech(null)}
                    aria-label={isId ? `Hapus filter ${selectedTech}` : `Remove ${selectedTech} filter`}
                    className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {searchQuery && (
                <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full bg-mono-surface-muted border border-mono-border-subtle text-xs font-sans">
                  <span>&ldquo;{searchQuery}&rdquo;</span>
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={isId ? "Hapus pencarian" : "Clear search"}
                    className="min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1 rounded-full text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-geist font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer ml-auto"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>{isId ? "Reset filter" : "Clear filters"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Timeline Content Stream (Uses div instead of nested main) */}
      <div className="flex flex-col gap-10 sm:gap-12" id="experience-container">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${engagementFilter}-${selectedTech || "all"}-${searchQuery}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex flex-col gap-10 sm:gap-12 w-full"
          >
            {currentVisibleItems.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl bg-mono-surface border border-mono-border-subtle">
                <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-700 dark:text-sky-400 flex items-center justify-center mb-3">
                  <Search className="w-5 h-5" />
                </div>
                <h3 className="font-geist text-base font-semibold text-slate-900 dark:text-white mb-1">
                  {isId
                    ? "Tidak ditemukan riwayat yang sesuai"
                    : "No matching trajectory records found"}
                </h3>
                <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mb-5 leading-relaxed">
                  {hasActiveFilters
                    ? isId
                      ? "Tidak ada rekam jejak untuk kriteria filter saat ini. Coba sesuaikan kata kunci atau reset filter."
                      : "No records matched current filter criteria. Try adjusting keywords or resetting filters."
                    : isId
                    ? "Belum ada rekam jejak yang tercatat pada kategori ini."
                    : "No records found in this category yet."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-geist font-semibold bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 transition-colors cursor-pointer min-h-[44px] sm:min-h-[38px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isId ? "Reset Semua Filter" : "Reset All Filters"}</span>
                  </button>
                )}
              </div>
            )}

            {activeTab === "all" && currentVisibleItems.length > 0 && (
              <>
                {[hasCorporateWork, hasInternships, hasEducation, hasOrganizations].filter(Boolean)
                  .length >= 2 && (
                  <nav
                    aria-label={isId ? "Navigasi cepat bagian riwayat" : "Quick section jump"}
                    className="flex flex-wrap items-center gap-1.5 -mt-2"
                  >
                    <span className="text-[11px] font-geist font-medium text-slate-500 dark:text-slate-400 mr-1">
                      {isId ? "Lompat ke:" : "Jump to:"}
                    </span>
                    {[
                      hasCorporateWork && {
                        id: "section-work",
                        label: isId ? "Kerja" : "Work",
                        count: filteredCorporate.length,
                      },
                      hasInternships && {
                        id: "section-internship",
                        label: isId ? "Magang & Riset" : "Internships",
                        count: filteredInternships.length,
                      },
                      hasEducation && {
                        id: "section-education",
                        label: isId ? "Pendidikan" : "Education",
                        count: filteredEducation.length,
                      },
                      hasOrganizations && {
                        id: "section-organization",
                        label: isId ? "Organisasi & Aktivitas" : "Organizations & Activities",
                        count: filteredOrganization.length,
                      },
                    ]
                      .filter((s): s is { id: string; label: string; count: number } => Boolean(s))
                      .map((section) => (
                        <button
                          key={section.id}
                          type="button"
                          onClick={() => {
                            const target = document.getElementById(section.id);
                            if (target) {
                              target.scrollIntoView({
                                behavior: prefersReduced ? "auto" : "smooth",
                                block: "start",
                              });
                            }
                          }}
                          className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full bg-mono-surface border border-mono-border-subtle hover:border-sky-500/40 text-xs font-geist font-medium text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
                        >
                          <span>{section.label}</span>
                          <span className="text-[10px] tabular-nums opacity-70">
                            {section.count}
                          </span>
                        </button>
                      ))}
                  </nav>
                )}

                {hasCorporateWork && (
                  <ExperienceTimelineSection
                    sectionId="section-work"
                    title={
                      isId
                        ? "Pengalaman Kerja Penuh Waktu"
                        : "Full-Time Work Experience"
                    }
                    items={filteredCorporate}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    onSelectTech={handleSelectTech}
                    selectedTech={selectedTech}
                    categoryKey="kerja"
                  />
                )}

                {hasInternships && (
                  <ExperienceTimelineSection
                    sectionId="section-internship"
                    title={
                      isId
                        ? "Pengalaman Magang & Riset Teknis"
                        : "Internships & Technical Research"
                    }
                    items={filteredInternships}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    onSelectTech={handleSelectTech}
                    selectedTech={selectedTech}
                    categoryKey="intern"
                  />
                )}

                {hasEducation && (
                  <ExperienceTimelineSection
                    sectionId="section-education"
                    title={
                      isId
                        ? "Riwayat Pendidikan Formal"
                        : "Formal Education History"
                    }
                    items={filteredEducation}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    onSelectTech={handleSelectTech}
                    selectedTech={selectedTech}
                    categoryKey="pendidikan"
                  />
                )}

                {hasOrganizations && (
                  <div
                    id="section-organization"
                    className="scroll-mt-24 flex flex-col gap-10 sm:gap-12"
                  >
                    {organizationCategoryGroups.map((group) => (
                      <ExperienceTimelineSection
                        key={group.key}
                        sectionId={`section-organization-${group.key.toLowerCase()}`}
                        title={group.title}
                        items={group.items}
                        expandedCards={expandedCards}
                        toggleCard={toggleCard}
                        onSelectTech={handleSelectTech}
                        selectedTech={selectedTech}
                        categoryKey="organisasi"
                      />
                    ))}
                  </div>
                )}
              </>
            )}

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
                selectedTech={selectedTech}
                categoryKey="kerja"
              />
            )}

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
                selectedTech={selectedTech}
                categoryKey="intern"
              />
            )}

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
                selectedTech={selectedTech}
                categoryKey="pendidikan"
              />
            )}

            {activeTab === "organization" && hasOrganizations && (
              <div className="flex flex-col gap-8 sm:gap-10">
                {organizationCategoryGroups.length > 1 && (
                  <div
                    role="group"
                    aria-label={isId ? "Filter kategori aktivitas" : "Filter activity category"}
                    className="flex flex-wrap items-center gap-1.5 -mt-2"
                  >
                    <button
                      type="button"
                      onClick={() => setActivityCategoryFilter("ALL")}
                      className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full border text-xs font-geist font-medium transition-colors cursor-pointer ${
                        activityCategoryFilter === "ALL"
                          ? "bg-sky-500/12 border-sky-500/40 text-sky-700 dark:text-sky-300 font-semibold"
                          : "bg-mono-surface border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <span>{isId ? "Semua Kategori" : "All Categories"}</span>
                      <span className="text-[10px] tabular-nums opacity-75">
                        {filteredOrganization.length}
                      </span>
                    </button>
                    {organizationCategoryGroups.map((group) => {
                      const isSelected = activityCategoryFilter === group.key;
                      return (
                        <button
                          key={group.key}
                          type="button"
                          onClick={() => setActivityCategoryFilter(group.key)}
                          className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full border text-xs font-geist font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-sky-500/12 border-sky-500/40 text-sky-700 dark:text-sky-300 font-semibold"
                              : "bg-mono-surface border-mono-border-subtle hover:border-mono-border-hover text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          <span>{group.shortLabel}</span>
                          <span className="text-[10px] tabular-nums opacity-75">
                            {group.items.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {visibleOrganizationGroups.map((group) => (
                  <ExperienceTimelineSection
                    key={group.key}
                    sectionId={`section-organization-${group.key.toLowerCase()}`}
                    title={group.title}
                    items={group.items}
                    expandedCards={expandedCards}
                    toggleCard={toggleCard}
                    onSelectTech={handleSelectTech}
                    selectedTech={selectedTech}
                    categoryKey="organisasi"
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ExperiencePublicClient;

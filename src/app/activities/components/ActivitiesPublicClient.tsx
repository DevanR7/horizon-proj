"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Users2, Plus, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Timeline } from "@/components/ui";
import {
  type PublicActivityItem,
  type ProfileDTO,
  type ActivitiesPublicClientProps,
  type ActivitySortCriteria,
  type ActivityViewMode,
  TYPE_CONFIG,
  TYPE_ORDER,
} from "../types";
import { ActivitiesHeroHeader } from "./ActivitiesHeroHeader";
import { ActivitiesSpotlight } from "./ActivitiesSpotlight";
import { ActivitiesFilterBar } from "./ActivitiesFilterBar";
import { PublicTimelineCard } from "./PublicTimelineCard";
import dynamic from "next/dynamic";

const ActivityDetailModal = dynamic(
  () => import("./ActivityDetailModal").then((m) => m.ActivityDetailModal),
  { ssr: false }
);

// Re-export types for backward compatibility
export type { PublicActivityItem, ProfileDTO, ActivitiesPublicClientProps };

export function ActivitiesPublicClient({
  activities,
  header,
}: ActivitiesPublicClientProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortCriteria, setSortCriteria] = useState<ActivitySortCriteria>("latest");
  const [viewMode, setViewMode] = useState<ActivityViewMode>("timeline");
  const [previewActivity, setPreviewActivity] = useState<PublicActivityItem | null>(null);

  // Restore filters and deep-linked activity from URL search parameters on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get("type");
    const qParam = params.get("q");
    const sortParam = params.get("sort") as ActivitySortCriteria | null;
    const viewParam = params.get("view") as ActivityViewMode | null;
    const idParam = params.get("id");

    if (typeParam) {
      setSelectedType(typeParam);
    }
    if (qParam) {
      setSearchQuery(qParam);
    }
    if (sortParam && ["latest", "oldest", "alpha"].includes(sortParam)) {
      setSortCriteria(sortParam);
    }
    if (viewParam && ["timeline", "grid"].includes(viewParam)) {
      setViewMode(viewParam);
    }
    if (idParam) {
      const targetAct = activities.find((a) => String(a.id) === idParam);
      if (targetAct) {
        setPreviewActivity(targetAct);
      }
    }
  }, [activities]);

  // Synchronize active filters with URL search parameters (non-reloading)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (selectedType !== "ALL") params.set("type", selectedType);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (sortCriteria !== "latest") params.set("sort", sortCriteria);
    if (viewMode !== "timeline") params.set("view", viewMode);
    if (previewActivity) params.set("id", String(previewActivity.id));

    const queryString = params.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;

    window.history.replaceState(null, "", newUrl);
  }, [selectedType, searchQuery, sortCriteria, viewMode, previewActivity]);

  // Featured activities for Spotlight Section
  const featuredActivities = useMemo(() => {
    return activities.filter((a) => a.isFeatured);
  }, [activities]);

  // Dynamically populated filter categories based on actual items in DB
  const filterCategories = useMemo(() => {
    const counts = new Map<string, number>();
    activities.forEach((act) => {
      const typeKey = act.type?.toUpperCase() || "OTHER";
      counts.set(typeKey, (counts.get(typeKey) || 0) + 1);
    });

    const categoriesList = [
      {
        value: "ALL",
        label: isId ? "Semua Kegiatan" : "All Activities",
        count: activities.length,
      },
    ];

    TYPE_ORDER.forEach((t) => {
      if (counts.has(t)) {
        const cfg = TYPE_CONFIG[t] || TYPE_CONFIG.OTHER;
        categoriesList.push({
          value: t,
          label: isId ? cfg.labelId : cfg.labelEn,
          count: counts.get(t) || 0,
        });
      }
    });

    return categoriesList;
  }, [activities, isId]);

  // Filtered and Sorted activities
  const filteredAndSortedActivities = useMemo(() => {
    const filtered = activities.filter((act) => {
      const matchesType =
        selectedType === "ALL" ||
        act.type?.toUpperCase() === selectedType.toUpperCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.organization.toLowerCase().includes(q) ||
        (act.role && act.role.toLowerCase().includes(q)) ||
        (act.skills && act.skills.toLowerCase().includes(q)) ||
        (act.location && act.location.toLowerCase().includes(q)) ||
        (act.description && act.description.toLowerCase().includes(q));

      return matchesType && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortCriteria === "latest") {
        const timeA = new Date(a.startDate).getTime();
        const timeB = new Date(b.startDate).getTime();
        return timeB - timeA;
      }
      if (sortCriteria === "oldest") {
        const timeA = new Date(a.startDate).getTime();
        const timeB = new Date(b.startDate).getTime();
        return timeA - timeB;
      }
      if (sortCriteria === "alpha") {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });
  }, [activities, selectedType, searchQuery, sortCriteria]);

  // Stitch 3-Section Partitioning:
  // BAGIAN 01: Organisasi Formal & Dewan Pengurus (ORGANIZATION)
  // BAGIAN 02: Kepanitiaan & Program Khusus (CAMPUS_EVENT / COMPETITION)
  // BAGIAN 03: Aktivitas Sosial, Pengabdian & Komunitas Terbuka (VOLUNTEER / ACADEMIC / OTHER)
  const categorizedSections = useMemo(() => {
    if (selectedType !== "ALL") {
      const activeMeta = TYPE_CONFIG[selectedType] || TYPE_CONFIG.OTHER;
      return [
        {
          key: selectedType,
          sectionNumber: "01",
          title: isId ? activeMeta.labelId : activeMeta.labelEn,
          subtitle: isId ? activeMeta.descriptionId : activeMeta.descriptionEn,
          items: filteredAndSortedActivities,
        },
      ];
    }

    const sections = [];

    const orgItems = filteredAndSortedActivities.filter(
      (a) => a.type?.toUpperCase() === "ORGANIZATION"
    );
    const eventItems = filteredAndSortedActivities.filter(
      (a) =>
        a.type?.toUpperCase() === "CAMPUS_EVENT" ||
        a.type?.toUpperCase() === "COMPETITION"
    );
    const communityItems = filteredAndSortedActivities.filter(
      (a) =>
        a.type?.toUpperCase() !== "ORGANIZATION" &&
        a.type?.toUpperCase() !== "CAMPUS_EVENT" &&
        a.type?.toUpperCase() !== "COMPETITION"
    );

    if (orgItems.length > 0) {
      sections.push({
        key: "ORGANIZATION",
        sectionNumber: "01",
        title: isId
          ? "Organisasi Formal & Dewan Pengurus"
          : "Formal Organizations & Executive Boards",
        subtitle: isId
          ? "Kepemimpinan struktural dalam organisasi kemahasiswaan, himpunan jurusan, dan lembaga perwakilan mahasiswa."
          : "Structural governance and executive leadership across student councils, departmental associations, and boards.",
        items: orgItems,
      });
    }

    if (eventItems.length > 0) {
      sections.push({
        key: "CAMPUS_EVENT",
        sectionNumber: "02",
        title: isId
          ? "Kepanitiaan & Program Khusus"
          : "Committees & Special Programs",
        subtitle: isId
          ? "Inisiatif pengarah kepanitiaan acara berskala besar, festival teknologi, seminar nasional, dan program kompetisi."
          : "Steering committee leadership for technical symposiums, hackathons, and strategic campus initiatives.",
        items: eventItems,
      });
    }

    if (communityItems.length > 0) {
      sections.push({
        key: "COMMUNITY",
        sectionNumber: "03",
        title: isId
          ? "Aktivitas Sosial, Pengabdian & Komunitas Terbuka"
          : "Community, Outreach & Volunteering",
        subtitle: isId
          ? "Dedikasi sosial kemasyarakatan, aksi relawan terbuka, asistensi akademik, dan kontribusi non-struktural."
          : "Social outreach, community volunteerism, academic teaching assistance, and open initiatives.",
        items: communityItems,
      });
    }

    return sections;
  }, [filteredAndSortedActivities, selectedType, isId]);

  // Page Header Text from PageHeaders DB table
  const pageTag = isId
    ? header?.tagId || header?.tag || "KEPEMIMPINAN & INISIATIF // 04"
    : header?.tag || "LEADERSHIP & INITIATIVES // 04";

  const pageHeading = isId
    ? header?.headingId || header?.heading || "Organisasi & Aktivitas"
    : header?.heading || "Organizations & Activities";

  const pageSubheading = isId
    ? header?.subheadingId ||
      header?.subheading ||
      "Arsip rekam jejak kepemimpinan, kepengurusan organisasi kemahasiswaan, kepanitiaan terarah, dan kontribusi komunitas yang tersinkronisasi langsung dari database sistem."
    : header?.subheading ||
      "Curated archive of executive leadership, student governance, specialized committees, and community stewardship synchronized directly from the database system.";

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 flex flex-col gap-8 sm:gap-10 font-sans text-mono-text-primary selection:bg-mono-accent selection:text-mono-canvas">
      {/* 1. HERO EDITORIAL HEADER (Standardized typography matching projects, experience, certif) */}
      <ActivitiesHeroHeader
        pageTag={pageTag}
        pageHeading={pageHeading}
        pageSubheading={pageSubheading}
        isId={isId}
      />

      {/* ZERO-DATA STATE: If database has 0 activities */}
      {activities.length === 0 ? (
        <section className="w-full max-w-2xl mx-auto py-12 sm:py-16 text-center">
          <div className="p-8 sm:p-10 rounded-2xl bg-mono-surface border border-mono-border-subtle shadow-xs flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-mono-surface-muted border border-mono-border-subtle flex items-center justify-center text-mono-text-primary mb-4">
              <Users2 className="w-6 h-6" />
            </div>
            <h3 className="font-sans text-lg sm:text-xl font-bold text-mono-text-primary mb-2">
              {isId ? "Belum Ada Data Kegiatan" : "No Activities Registered"}
            </h3>
            <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans max-w-md mb-6">
              {isId
                ? "Data organisasi, kepanitiaan event, dan rekam jejak kepemimpinan belum ditambahkan ke database. Anda dapat menambahkannya melalui modul Admin Kegiatan."
                : "No activities, organizations, or leadership footprints have been registered in the database yet. You can manage and add them via the Admin Panel."}
            </p>
            <Link
              href="/admin/activities"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-mono-text-primary text-mono-canvas hover:opacity-90 font-geist font-semibold text-xs uppercase tracking-wider transition-opacity shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{isId ? "Buka Modul Admin Kegiatan" : "Open Admin Activities"}</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* 2. CONTROLS & FILTER TOOLBAR (Placed directly under header, matching Stitch) */}
          <ActivitiesFilterBar
            isId={isId}
            viewMode={viewMode}
            setViewMode={setViewMode}
            sortCriteria={sortCriteria}
            setSortCriteria={setSortCriteria}
            filterCategories={filterCategories}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filteredCount={filteredAndSortedActivities.length}
            featuredCount={featuredActivities.length}
          />

          {/* 3. SPOTLIGHT FEATURED ACTIVITIES (Matching Stitch "Sorotan Kepemimpinan Utama") */}
          {selectedType === "ALL" && !searchQuery && featuredActivities.length > 0 && (
            <ActivitiesSpotlight
              featuredActivities={featuredActivities}
              isId={isId}
              onPreview={setPreviewActivity}
            />
          )}

          {/* 4. MAIN ACTIVITIES LISTING (SECTIONED TIMELINE / BENTO GRID) */}
          {filteredAndSortedActivities.length === 0 ? (
            /* EMPTY STATE: Search/Filter yielded 0 results */
            <div className="py-16 text-center rounded-2xl bg-mono-surface border border-mono-border-subtle p-8">
              <Users2 className="w-10 h-10 mx-auto text-mono-text-muted mb-3" />
              <p className="text-sm text-mono-text-secondary font-sans mb-1">
                {isId
                  ? "Tidak ada kegiatan yang sesuai dengan kriteria filter atau pencarian Anda."
                  : "No activities match your current filter or search criteria."}
              </p>
              <p className="text-xs text-mono-text-muted font-mono mb-5">
                Query: &quot;{searchQuery || selectedType}&quot;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedType("ALL");
                  setSearchQuery("");
                  setSortCriteria("latest");
                }}
                className="px-4 py-2 rounded-lg bg-mono-surface-muted hover:bg-mono-border-subtle text-mono-text-primary text-xs font-geist font-medium border border-mono-border-subtle cursor-pointer transition-colors"
              >
                {isId ? "Reset Filter & Pencarian" : "Reset Filter & Search"}
              </button>
            </div>
          ) : (
            /* SECTIONS RENDER */
            <div className="flex flex-col gap-10 sm:gap-14">
              {categorizedSections.map((sec) => (
                <section key={sec.key} className="flex flex-col gap-4">
                  {/* Section Header: e.g. "BAGIAN 01 - ORGANISASI FORMAL" */}
                  {sec.title && (
                    <div className="flex items-center justify-between pb-3 border-b border-mono-border-subtle">
                      <div className="flex items-center gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-mono-text-primary shrink-0" />
                        <h2 className="font-sans text-lg sm:text-xl font-bold text-mono-text-primary tracking-tight">
                          {sec.title}
                        </h2>
                      </div>
                      <span className="font-geist font-semibold text-xs uppercase tracking-wider text-mono-text-muted">
                        BAGIAN {sec.sectionNumber}
                      </span>
                    </div>
                  )}

                  {/* Content Render: Switch between Timeline and Bento Grid View */}
                  {viewMode === "timeline" ? (
                    <Timeline size="md" className="py-2">
                      {sec.items.map((item, index) => {
                        const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.OTHER;
                        return (
                          <PublicTimelineCard
                            key={item.id}
                            item={item}
                            groupMeta={config}
                            IconComp={config.icon}
                            isLast={index === sec.items.length - 1}
                            isId={isId}
                            onPreview={setPreviewActivity}
                            viewMode="timeline"
                          />
                        );
                      })}
                    </Timeline>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                      {sec.items.map((item, index) => {
                        const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.OTHER;
                        return (
                          <PublicTimelineCard
                            key={item.id}
                            item={item}
                            groupMeta={config}
                            IconComp={config.icon}
                            isLast={index === sec.items.length - 1}
                            isId={isId}
                            onPreview={setPreviewActivity}
                            viewMode="grid"
                          />
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </>
      )}

      {/* Reciprocal Cross-Link Callout to /experience */}
      <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-mono-surface border border-mono-border-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 max-w-xl">
          <span className="text-sm font-semibold text-mono-text-primary">
            {isId ? "Rekam Jejak Rekayasa Perangkat Lunak & CV" : "Engineering Trajectory & CV Experience"}
          </span>
          <span className="text-xs text-mono-text-muted leading-relaxed">
            {isId
              ? "Lihat riwayat pengalaman kerja produksi, spesialisasi teknis backend/full-stack, dan jenjang pendidikan formal di halaman lintasan karier."
              : "Review production work history, engineering specializations, and formal academic foundation in our verified career trajectory."}
          </span>
        </div>
        <Link
          href="/experience"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-sky-600 dark:text-sky-400 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 transition-all shrink-0 cursor-pointer"
        >
          <span>{isId ? "Buka Lintasan Karier" : "View Experience"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 6. INTERACTIVE ACTIVITY DETAIL MODAL (Lazy-Loaded) */}
      {previewActivity && (
        <ActivityDetailModal
          previewActivity={previewActivity}
          onClose={() => setPreviewActivity(null)}
          isId={isId}
        />
      )}
    </div>
  );
}

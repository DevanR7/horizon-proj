"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Users2, Plus } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Timeline } from "@/components/ui";
import {
  type PublicActivityItem,
  type ProfileDTO,
  type ActivitiesPublicClientProps,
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
import { ActivitiesCollaborationInvite } from "./ActivitiesCollaborationInvite";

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
  const [previewActivity, setPreviewActivity] = useState<PublicActivityItem | null>(null);

  // Featured activity (if any is marked isFeatured in DB)
  const spotlightActivity = useMemo(() => {
    if (activities.length === 0) return null;
    return activities.find((a) => a.isFeatured) || null;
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

  // Filtered activities
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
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
        (act.location && act.location.toLowerCase().includes(q));

      return matchesType && matchesSearch;
    });
  }, [activities, selectedType, searchQuery]);

  // Separated activities: Organisasi, Kepanitiaan, and Lainnya
  const separatedSections = useMemo(() => {
    if (selectedType !== "ALL") {
      return [
        {
          key: selectedType,
          title: "",
          subtitle: "",
          items: filteredActivities,
        },
      ];
    }

    const sections = [];
    const orgItems = filteredActivities.filter(
      (a) => a.type?.toUpperCase() === "ORGANIZATION"
    );
    const eventItems = filteredActivities.filter(
      (a) => a.type?.toUpperCase() === "CAMPUS_EVENT"
    );
    const otherItems = filteredActivities.filter(
      (a) =>
        a.type?.toUpperCase() !== "ORGANIZATION" &&
        a.type?.toUpperCase() !== "CAMPUS_EVENT"
    );

    if (orgItems.length > 0) {
      sections.push({
        key: "ORGANIZATION",
        title: isId ? "Organisasi Kemahasiswaan" : "Student Organizations",
        subtitle: isId
          ? "Kepengurusan struktural organisasi, himpunan mahasiswa, dan dewan perwakilan."
          : "Structural leadership across student organizations, associations, and councils.",
        items: orgItems,
      });
    }

    if (eventItems.length > 0) {
      sections.push({
        key: "CAMPUS_EVENT",
        title: isId ? "Kepanitiaan & Program Event" : "Committees & Events",
        subtitle: isId
          ? "Inisiatif kepanitiaan acara, festival kampus, seminar, dan proyek terarah."
          : "Event committees, project initiatives, symposiums, and campus programs.",
        items: eventItems,
      });
    }

    if (otherItems.length > 0) {
      sections.push({
        key: "OTHER",
        title: isId ? "Aktivitas & Inisiatif Lainnya" : "Other Activities & Engagements",
        subtitle: isId
          ? "Asistensi pengajaran akademik, aksi kerelawanan, dan kontribusi non-struktural."
          : "Academic teaching assistance, volunteering, and other non-structural contributions.",
        items: otherItems,
      });
    }

    return sections;
  }, [filteredActivities, selectedType, isId]);

  // Page Header Text
  const pageTag = isId
    ? header?.tagId || header?.tag || "REKAM JEJAK KEPEMIMPINAN // 04"
    : header?.tag || "LEADERSHIP & INITIATIVES // 04";

  const pageHeading = isId
    ? header?.headingId || header?.heading || "Aktivitas, Organisasi & Jejak Kepemimpinan"
    : header?.heading || "Activities, Organizations & Leadership Footprints";

  const pageSubheading = isId
    ? header?.subheadingId ||
      header?.subheading ||
      "Rekam jejak kontribusi struktural, dedikasi organisasi kemahasiswaan, kepanitiaan inisiatif, dan tanggung jawab kepemimpinan yang terintegrasi langsung dengan database sistem."
    : header?.subheading ||
      "A chronicle of structural governance, student leadership, initiative committees, and technical responsibilities synchronized directly from the database system.";

  return (
    <div className="w-full text-[#1e1b19] dark:text-[#F5F2EB] selection:bg-[#C29B72]/30 selection:text-white">
      {/* 1. HERO EDITORIAL HEADER */}
      <ActivitiesHeroHeader
        pageTag={pageTag}
        pageHeading={pageHeading}
        pageSubheading={pageSubheading}
        activitiesCount={activities.length}
        isId={isId}
      />

      {/* EMPTY STATE (If no activities in DB) */}
      {activities.length === 0 ? (
        <section className="w-full px-4 sm:px-6 lg:px-10 max-w-3xl mx-auto py-16 sm:py-24 text-center">
          <div className="p-8 sm:p-12 rounded-3xl bg-white/80 dark:bg-[#181615] border border-stone-200/80 dark:border-[#2E2A27] shadow-xl flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-[#C29B72]/15 border border-[#C29B72]/30 flex items-center justify-center text-[#8f663c] dark:text-[#e9bf93] mb-5">
              <Users2 className="w-8 h-8" />
            </div>
            <h3 className="font-geist text-xl sm:text-2xl font-bold text-stone-900 dark:text-white mb-2">
              {isId ? "Belum Ada Data Kegiatan" : "No Activities Registered"}
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light max-w-md mb-6">
              {isId
                ? "Data organisasi, kepanitiaan event, dan rekam jejak kepemimpinan belum ditambahkan ke database. Anda dapat menambahkannya melalui modul Admin Kegiatan."
                : "No activities, organizations, or leadership footprints have been registered in the database yet. You can manage and add them via the Admin Panel."}
            </p>
            <Link
              href="/admin/activities"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#C29B72]/20"
            >
              <Plus className="w-4 h-4" />
              <span>{isId ? "Buka Modul Admin Kegiatan" : "Open Admin Activities"}</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* 2. SPOTLIGHT FEATURED ACTIVITY (IF MARKED FEATURED IN DB) */}
          {spotlightActivity && (
            <ActivitiesSpotlight
              spotlightActivity={spotlightActivity}
              isId={isId}
              onPreview={setPreviewActivity}
            />
          )}

          {/* 3. ACTIVITY TIMELINE MAIN SECTION */}
          <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-14 max-w-7xl 2xl:max-w-[1440px] mx-auto">
            <div className="flex flex-col gap-8 sm:gap-10">
              <ActivitiesFilterBar
                isId={isId}
                viewMode="stream"
                setViewMode={() => {}}
                filterCategories={filterCategories}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />

              {/* TIMELINE RENDER */}
              {filteredActivities.length === 0 ? (
                <div className="py-16 text-center rounded-2xl bg-white/60 dark:bg-[#1C1917]/60 border border-stone-200 dark:border-[#2E2A27]">
                  <Users2 className="w-10 h-10 mx-auto text-stone-400 mb-3" />
                  <p className="text-sm text-stone-600 dark:text-stone-400">
                    {isId
                      ? "Tidak ada kegiatan yang sesuai dengan kriteria filter."
                      : "No activities match your query."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedType("ALL");
                      setSearchQuery("");
                    }}
                    className="mt-4 px-4 py-1.5 rounded-xl bg-[#C29B72]/20 text-[#8f663c] dark:text-[#e9bf93] text-xs font-medium cursor-pointer"
                  >
                    {isId ? "Reset Filter" : "Reset Filter"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-12 sm:gap-16">
                  {separatedSections.map((sec) => (
                    <section key={sec.key} className="flex flex-col gap-4">
                      {sec.title && (
                        <div className="flex flex-col gap-1 pb-3 border-b border-stone-200/80 dark:border-[#2E2A27]">
                          <div className="flex items-center gap-2.5">
                            <h3 className="font-geist text-lg sm:text-xl font-bold text-stone-900 dark:text-white">
                              {sec.title}
                            </h3>
                            <span className="text-xs text-stone-400 font-mono">
                              ({sec.items.length})
                            </span>
                          </div>
                          {sec.subtitle && (
                            <p className="text-xs text-stone-500 dark:text-[#A8A29E] font-light">
                              {sec.subtitle}
                            </p>
                          )}
                        </div>
                      )}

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
                            />
                          );
                        })}
                      </Timeline>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 5. COLLABORATION INQUIRY INVITE SECTION */}
          <ActivitiesCollaborationInvite isId={isId} />
        </>
      )}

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

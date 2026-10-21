"use client";

import React from "react";
import { Award, BookOpen, Terminal, GraduationCap, Filter } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { PublicSearchBar } from "@/components/portfolio/ui";

export interface CertificatesHeroHeaderProps {
  pageTag: string;
  pageHeading: string;
  pageSubheading: string;
  certificationsCount: number;
  isId: boolean;
  selectedType: string;
  setSelectedType: (type: string) => void;
  typeCounts: { ALL: number; CERTIFICATION: number; COURSE: number; BOOTCAMP: number; WORKSHOP: number };
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  categories: Array<{ name: string; count: number }>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export function CertificatesHeroHeader({
  pageTag,
  pageHeading,
  pageSubheading,
  certificationsCount,
  isId,
  selectedType,
  setSelectedType,
  typeCounts,
  selectedCategory,
  setSelectedCategory,
  categories,
  searchQuery,
  setSearchQuery,
}: CertificatesHeroHeaderProps) {
  const typeTabs = [
    { id: "ALL", label: isId ? "Semua" : "All", icon: Filter, count: typeCounts.ALL },
    { id: "CERTIFICATION", label: isId ? "Sertifikasi Profesi" : "Certifications", icon: Award, count: typeCounts.CERTIFICATION },
    { id: "COURSE", label: isId ? "Kursus & Pelatihan" : "Courses", icon: BookOpen, count: typeCounts.COURSE },
    { id: "BOOTCAMP", label: "Bootcamp", icon: Terminal, count: typeCounts.BOOTCAMP },
    { id: "WORKSHOP", label: "Workshop", icon: GraduationCap, count: typeCounts.WORKSHOP },
  ].filter((tab) => tab.id === "ALL" || tab.count > 0);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-6 sm:pt-10 pb-8 sm:pb-12 max-w-7xl 2xl:max-w-[1440px] mx-auto">
      <ScrollReveal direction="up" distance={16} delay={40}>
        <div className="flex flex-col gap-6 sm:gap-8">
          {/* Top metadata strip - Clean, non-beacon typography */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-stone-200/80 dark:border-[#2E2A27]">
            <span className="font-geist font-semibold text-xs uppercase tracking-[0.2em] text-[#8f663c] dark:text-[#e9bf93]">
              {pageTag}
            </span>

            {certificationsCount > 0 && (
              <span className="font-mono text-xs uppercase tracking-wider text-stone-500 dark:text-[#A8A29E]">
                {isId
                  ? `${certificationsCount} Kredensial & Kursus Terverifikasi`
                  : `${certificationsCount} Verified Credentials & Courses`}
              </span>
            )}
          </div>

          {/* Headline and narrative split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-baseline">
            <div className="lg:col-span-8 flex flex-col gap-3">
              <h1 className="font-geist text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1e1b19] dark:text-white leading-[1.1]">
                {pageHeading.includes("&") ? (
                  <>
                    <span>{pageHeading.split("&")[0].trim()}</span>{" "}
                    <br className="hidden sm:inline" />
                    <span className="italic font-serif font-normal text-[#8f663c] dark:text-[#e9bf93]">
                      & {pageHeading.split("&")[1].trim()}
                    </span>
                  </>
                ) : (
                  pageHeading
                )}
              </h1>
            </div>
            <div className="lg:col-span-4 flex flex-col justify-end">
              <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light">
                {pageSubheading}
              </p>
            </div>
          </div>

          {/* Search & Filter Toolbar - Organic rounded pills, no boxy rectangles */}
          {certificationsCount > 0 && (
            <div className="pt-3 flex flex-col gap-4 border-t border-stone-200/60 dark:border-[#2E2A27]/80">
              {/* Type Switcher Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {typeTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isSelected = selectedType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedType(tab.id)}
                      className={`group flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "bg-[#800020] text-white shadow-md shadow-[#800020]/25 font-bold"
                          : "bg-stone-100/80 dark:bg-[#1f1d1b] text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white border border-stone-200/80 dark:border-[#2E2A27]"
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-[#C29B72]"}`} />
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-stone-200/70 dark:bg-[#2E2A27] text-stone-600 dark:text-[#A8A29E]"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Category Pills & Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("ALL")}
                    className={`group flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-wide transition-all duration-200 cursor-pointer ${
                      selectedCategory === "ALL"
                        ? "bg-[#C29B72] text-[#141211] font-semibold shadow-xs"
                        : "bg-stone-100/80 dark:bg-[#1C1917]/80 text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white border border-stone-200/70 dark:border-[#2E2A27]"
                    }`}
                  >
                    <span>{isId ? "Semua Topik" : "All Topics"}</span>
                  </button>

                  {categories.map((cat) => {
                    const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase();
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => setSelectedCategory(cat.name)}
                        className={`group flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-wide transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "bg-[#C29B72] text-[#141211] font-semibold shadow-xs"
                            : "bg-stone-100/80 dark:bg-[#1C1917]/80 text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white border border-stone-200/70 dark:border-[#2E2A27]"
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                            isSelected
                              ? "bg-black/15 text-[#141211]"
                              : "bg-stone-200/70 dark:bg-[#2E2A27] text-stone-600 dark:text-[#A8A29E]"
                          }`}
                        >
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Pill Search input */}
                <div className="w-full sm:w-64">
                  <PublicSearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder={isId ? "Cari sertifikat..." : "Search certificate..."}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollReveal>
    </section>
  );
}

export default CertificatesHeroHeader;

"use client";

import React from "react";
import { Search, X, Award, BookOpen, Terminal, GraduationCap, Filter } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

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
    <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-6 sm:pt-10 pb-10 sm:pb-14 max-w-7xl 2xl:max-w-[1440px] mx-auto">
      <ScrollReveal direction="up" distance={20} delay={50}>
        <div className="flex flex-col gap-6 sm:gap-8">
          {/* Top metadata strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-stone-200/80 dark:border-[#2E2A27]">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C29B72] dark:bg-[#e9bf93] animate-pulse" />
              <span className="font-mono text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
                {pageTag}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-[#A8A29E] font-mono">
              <span className="uppercase tracking-wider">
                {certificationsCount > 0
                  ? isId
                    ? `${certificationsCount} Kredensial & Kursus`
                    : `${certificationsCount} Credentials & Courses`
                  : isId
                  ? "Registri Siap"
                  : "Registry Ready"}
              </span>
              <span className="text-stone-300 dark:text-stone-700">/</span>
              <span className="uppercase tracking-wider text-[#8f663c] dark:text-[#e9bf93] font-medium">
                {isId ? "Status Ledger: Aktif" : "Ledger Status: Active"}
              </span>
            </div>
          </div>

          {/* Headline and narrative split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-baseline">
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

          {/* Search & Domain Filter Toolbar (Only when certifications exist) */}
          {certificationsCount > 0 && (
            <div className="pt-4 flex flex-col gap-4 border-t border-stone-200/60 dark:border-[#2E2A27]/80">
              {/* Type Switcher Pills (All / Certifications / Courses / Bootcamps / Workshops) */}
              <div className="flex flex-wrap items-center gap-2">
                {typeTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isSelected = selectedType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedType(tab.id)}
                      className={`group flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "bg-[#800020] text-white shadow-md shadow-[#800020]/25 font-bold"
                          : "bg-stone-100/80 dark:bg-[#1f1d1b] text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white border border-stone-200/80 dark:border-[#2E2A27]"
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-[#C29B72]"}`} />
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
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
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("ALL")}
                    className={`group flex items-center gap-2 px-3 py-1 rounded-lg text-[11px] font-medium uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      selectedCategory === "ALL"
                        ? "bg-[#C29B72] text-[#141211] font-semibold shadow-xs"
                        : "bg-white/80 dark:bg-[#1C1917]/80 text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white border border-stone-200/80 dark:border-[#2E2A27]"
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
                        className={`group flex items-center gap-2 px-3 py-1 rounded-lg text-[11px] font-medium uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "bg-[#C29B72] text-[#141211] font-semibold shadow-xs"
                            : "bg-white/80 dark:bg-[#1C1917]/80 text-stone-600 dark:text-[#A8A29E] hover:text-stone-900 dark:hover:text-white border border-stone-200/80 dark:border-[#2E2A27]"
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span
                          className={`px-1 py-0.2 rounded text-[10px] font-mono ${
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

              {/* Search input */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isId ? "Cari sertifikat atau keahlian..." : "Search certificate or skill..."}
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-white/70 dark:bg-[#1C1917]/70 border border-stone-200/80 dark:border-[#2E2A27] text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:border-[#C29B72] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </ScrollReveal>
  </section>
);
}

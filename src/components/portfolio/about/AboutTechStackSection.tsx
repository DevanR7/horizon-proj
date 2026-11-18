"use client";

import React, { useState, useMemo } from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BorderGlow } from "@/components/ui/BorderGlow";
import { TechIcon } from "@/components/ui/TechIcons";
import { useLanguage } from "@/context/LanguageContext";

export interface SkillItem {
  id: number;
  name: string;
  category: string | null;
  iconName: string | null;
  imageUrl: string | null;
  order: number;
  description: string | null;
  isFeatured?: boolean;
  proficiency?: number | null;
}

export interface AboutTechStackSectionProps {
  skills?: SkillItem[];
}

function getSkillBorderTheme(category: string | null, index: number) {
  const cat = category?.toLowerCase() || "";
  if (cat.includes("front") || cat.includes("framework")) {
    return {
      colors: ["#38bdf8", "#818cf8", "#67e8f9"],
      glowColor: "205 85 75",
    };
  }
  if (cat.includes("back") || cat.includes("server")) {
    return {
      colors: ["#a855f7", "#6366f1", "#c084fc"],
      glowColor: "265 80 75",
    };
  }
  if (cat.includes("data") || cat.includes("db") || cat.includes("sql")) {
    return {
      colors: ["#10b981", "#14b8a6", "#34d399"],
      glowColor: "165 75 70",
    };
  }
  if (cat.includes("api") || cat.includes("devops") || cat.includes("cloud") || cat.includes("tool")) {
    return {
      colors: ["#f59e0b", "#fb923c", "#fcd34d"],
      glowColor: "35 90 70",
    };
  }
  const FALLBACK_THEMES = [
    { colors: ["#38bdf8", "#0284c7", "#64748b"], glowColor: "199 89 48" },
    { colors: ["#38bdf8", "#818cf8", "#0284c7"], glowColor: "205 85 75" },
    { colors: ["#f59e0b", "#fb923c", "#d97706"], glowColor: "35 90 70" },
    { colors: ["#10b981", "#2dd4bf", "#059669"], glowColor: "160 75 65" },
  ];
  return FALLBACK_THEMES[index % FALLBACK_THEMES.length];
}

export function AboutTechStackSection({ skills = [] }: AboutTechStackSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  // Derive unique categories dynamically
  const categories = useMemo(() => {
    const set = new Set<string>();
    skills.forEach((s) => {
      if (s.category && s.category.trim()) {
        set.add(s.category.trim());
      }
    });
    return ["ALL", ...Array.from(set)];
  }, [skills]);

  const [activeCategory, setActiveCategory] = useState<string>("ALL");

  // Filter skills by selected category
  const filteredSkills = useMemo(() => {
    if (activeCategory === "ALL") return skills;
    return skills.filter(
      (s) => s.category?.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [skills, activeCategory]);

  return (
    <section className="w-full my-12 sm:my-20">
      {/* Section Header */}
      <ScrollReveal direction="up" distance={16} delay={0}>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <div className="mb-2">
              <span className="font-geist font-semibold text-[11px] sm:text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                {isId ? "Ekosistem & Keahlian Teknis" : "Technical Fluency & Ecosystem"}
              </span>
            </div>
            <h2 className="font-geist text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-2.5">
              {isId ? "Stack Teknologi & Standar Arsitektur" : "Production-Tested Technologies"}
            </h2>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light max-w-2xl leading-relaxed">
              {isId
                ? "Bahasa pemrograman, framework modern, basis data, dan antarmuka API yang digunakan untuk membangun sistem berkinerja tinggi."
                : "Languages, modern frameworks, databases, and APIs applied in production to deliver resilient and scalable systems."}
            </p>
          </div>

          {/* Category Switcher Pills */}
          {categories.length > 2 && (
            <div
              role="tablist"
              aria-label={isId ? "Filter kategori keahlian" : "Skill category filter"}
              className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100/90 dark:bg-slate-950/90 rounded-full border border-slate-200/70 dark:border-slate-800"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none ${
                      isActive
                        ? "bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-sm border border-sky-500/30"
                        : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </ScrollReveal>

      {/* Skills Grid */}
      {filteredSkills.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredSkills.map((skill, idx) => {
            const proficiency =
              typeof skill.proficiency === "number" && skill.proficiency >= 0
                ? Math.min(skill.proficiency, 100)
                : null;

            // Strip HTML from description if any
            const cleanDesc = skill.description
              ? skill.description.replace(/<[^>]*>?/gm, "").trim()
              : null;

            const themeConfig = getSkillBorderTheme(skill.category, idx);

            return (
              <ScrollReveal
                key={skill.id || idx}
                direction="up"
                distance={20}
                delay={idx * 40}
                className="h-full"
              >
                <BorderGlow
                  colors={themeConfig.colors}
                  glowColor={themeConfig.glowColor}
                  borderRadius={16}
                  glowRadius={30}
                  glowIntensity={0.9}
                  edgeSensitivity={10}
                  className="group hover:-translate-y-1 transition-all duration-300 h-full motion-reduce:hover:transform-none motion-reduce:transition-none"
                  contentClassName="p-4 sm:p-5 flex flex-col justify-between h-full"
                >
                  <div>
                    {/* Top row: Icon + Category Badge */}
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-center p-2 group-hover:border-sky-500/40 transition-colors">
                        <TechIcon
                          name={skill.iconName || skill.name}
                          imageUrl={skill.imageUrl}
                          className="w-5 h-5"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        {skill.isFeatured && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-mono uppercase font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                            Core
                          </span>
                        )}
                        {skill.category && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800">
                            {skill.category}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Skill Title */}
                    <h3 className="font-geist text-base font-semibold text-slate-900 dark:text-slate-100 mb-1 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      {skill.name}
                    </h3>

                    {/* Description Excerpt */}
                    {cleanDesc && (
                      <p className="text-xs text-stone-500 dark:text-stone-400 font-light line-clamp-2 leading-relaxed mb-3">
                        {cleanDesc}
                      </p>
                    )}
                  </div>

                  {/* Proficiency Indicator */}
                  {proficiency !== null && (
                    <div className="pt-3 border-t border-stone-100 dark:border-[#252220] mt-3">
                      <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 dark:text-stone-400 mb-1.5">
                        <span className="font-light">{isId ? "Tingkat Kemahiran" : "Proficiency"}</span>
                        <span className="font-medium text-sky-600 dark:text-sky-400 tabular-nums">
                          {proficiency}%
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={proficiency}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${skill.name} ${isId ? "tingkat kemahiran" : "proficiency"}`}
                        className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-800"
                      >
                        <div
                          className="h-full bg-gradient-to-r from-sky-600 to-sky-400 rounded-full transition-all duration-700 ease-out motion-reduce:transition-none"
                          style={{ width: `${proficiency}%` }}
                        />
                      </div>
                    </div>
                  )}
                </BorderGlow>
              </ScrollReveal>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 text-stone-500 text-sm">
          {isId ? "Belum ada data teknologi." : "No technology data found."}
        </div>
      )}
    </section>
  );
}

export default AboutTechStackSection;

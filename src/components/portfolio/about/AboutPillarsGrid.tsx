"use client";

import React from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BorderGlow } from "@/components/ui/BorderGlow";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { CheckCircle2, Cpu } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  DEFAULT_PILLARS,
  PILLAR_COLORS,
  PILLAR_ICONS,
} from "./constants";
import { hyphenateText } from "@/lib/syllabify";

const PILLAR_BORDER_THEMES = [
  {
    // Systems & Business Workflow Analysis
    colors: ["#38bdf8", "#0284c7", "#64748b"],
    glowColor: "205 85 75",
  },
  {
    // Modern Web & Application Engineering
    colors: ["#38bdf8", "#0284c7", "#0f172a"],
    glowColor: "205 85 75",
  },
  {
    // Data-Driven Systems & Growth Strategy
    colors: ["#0284c7", "#38bdf8", "#475569"],
    glowColor: "205 85 75",
  },
  {
    // Creative Direction & Interface Systems
    colors: ["#38bdf8", "#64748b", "#0284c7"],
    glowColor: "205 85 75",
  },
];

export interface CapabilityPillarItem {
  id?: number;
  iconName?: string | null;
  title: string;
  description: string;
  specs: string;
  order?: number;
}

export interface AboutPillarsGridProps {
  dbPillars?: CapabilityPillarItem[];
}

export function AboutPillarsGrid({ dbPillars = [] }: AboutPillarsGridProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const pillars =
    dbPillars && dbPillars.length > 0
      ? dbPillars.map((p, idx) => ({
          icon: (p.iconName && PILLAR_ICONS[p.iconName]) || Cpu,
          title: p.title,
          color: PILLAR_COLORS[idx % PILLAR_COLORS.length],
          description: p.description,
          specs: p.specs ? p.specs.split(",").map((s) => s.trim()).filter(Boolean) : [],
        }))
      : DEFAULT_PILLARS.map((p) => ({
          icon: p.icon,
          title: isId && p.titleId ? p.titleId : p.title,
          color: p.color,
          description: isId ? p.description : (p.descriptionEn || p.description),
          specs: p.specs,
        }));

  return (
    <section className="w-full my-12 sm:my-20">
      {/* Section Header */}
      <ScrollReveal direction="up" distance={16} delay={0}>
        <div className="mb-10 sm:mb-12">
          <div className="mb-2">
            <span className="font-geist font-semibold text-[11px] sm:text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider">
              {isId ? "Kompetensi & Prinsip Eksekusi" : "Core Disciplines & Execution"}
            </span>
          </div>
          <h2 className="font-geist text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
            {isId ? "4 Pilar Kapabilitas Sistem & Visual" : "4 Systems & Visual Engineering Pillars"}
          </h2>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light max-w-2xl leading-relaxed">
            {isId
              ? "Perpaduan antara analisis sistem informasi (Cum Laude, IPK 3,93), pengembangan web full-stack, kepekaan antarmuka dari latar belakang multimedia 3D, serta disiplin kerja hingga tuntas."
              : "A grounded combination of Information Systems analysis (Cum Laude, GPA 3.93), full-stack web engineering, interface clarity from a 3D multimedia background, and start-to-finish execution discipline."}
          </p>
        </div>
      </ScrollReveal>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map((pillar, idx) => {
          const Icon = pillar.icon;
          const themeConfig = PILLAR_BORDER_THEMES[idx % PILLAR_BORDER_THEMES.length];
          return (
            <ScrollReveal
              key={idx}
              direction="up"
              distance={24}
              delay={idx * 90}
              className="h-full"
            >
              <BorderGlow
                colors={themeConfig.colors}
                glowColor={themeConfig.glowColor}
                borderRadius={16}
                glowRadius={36}
                glowIntensity={1.0}
                edgeSensitivity={10}
                className="group hover:-translate-y-1 transition-all duration-300 h-full motion-reduce:hover:transform-none motion-reduce:transition-none"
                contentClassName="p-6 sm:p-8 flex flex-col justify-between h-full"
              >
                <div>
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center border ${pillar.color} mb-5 transition-transform group-hover:scale-105 duration-300 motion-reduce:group-hover:scale-100 motion-reduce:transition-none`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-geist text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                    {pillar.title}
                  </h3>
                  <RichTextContent
                    content={pillar.description}
                    defaultAlign="left"
                    hyphenatePlain={false}
                    className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light mb-6"
                  />
                </div>

                {pillar.specs.length > 0 && (
                  <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap gap-2">
                    {pillar.specs.map((spec, sIdx) => (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 text-[11px] font-sans font-medium leading-snug text-slate-700 dark:text-slate-300 whitespace-normal break-words text-left"
                        style={{ hyphens: "manual", wordBreak: "normal" }}
                        lang={isId ? "id" : "en"}
                      >
                        <CheckCircle2 className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0" />
                        <span>{hyphenateText(spec)}</span>
                      </span>
                    ))}
                  </div>
                )}
              </BorderGlow>
            </ScrollReveal>
          );
        })}
      </div>

    </section>
  );
}

export default AboutPillarsGrid;

"use client";

import React from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { CheckCircle2, Cpu } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  DEFAULT_PILLARS,
  PILLAR_COLORS,
  PILLAR_ICONS,
} from "./constants";
import { hyphenateText } from "@/lib/syllabify";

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
            <span className="font-geist font-semibold text-[11px] sm:text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-[0.2em]">
              {isId ? "Fondasi & Kapabilitas Rekayasa" : "Architectural Foundations & Disciplines"}
            </span>
          </div>
          <h2 className="font-geist text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#1e1b19] dark:text-[#F5F2EB] mb-3">
            {isId ? "4 Pilar Kapabilitas Multidisiplin" : "4 Multidisciplinary Engineering Pillars"}
          </h2>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light max-w-2xl leading-relaxed">
            {isId
              ? "Sinergi terpadu antara analisis sistem, rekayasa web berkecepatan tinggi, perancangan kampanye pertumbuhan terukur, dan tata kelola media kreatif."
              : "A structured convergence of workflow analysis, modern web engineering, data-backed growth marketing, and cohesive creative design."}
          </p>
        </div>
      </ScrollReveal>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <ScrollReveal
              key={idx}
              direction="up"
              distance={24}
              delay={idx * 90}
              className="h-full"
            >
              <div className="p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#1C1917]/75 backdrop-blur-md border border-stone-200/80 dark:border-[#2E2A27] shadow-sm hover:border-[#C29B72]/50 transition-all duration-300 flex flex-col justify-between h-full group hover:-translate-y-1">
                <div>
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center border ${pillar.color} mb-5 transition-transform group-hover:scale-105 duration-300`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-geist text-lg sm:text-xl font-semibold text-[#1e1b19] dark:text-[#F5F2EB] mb-2.5">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light mb-6">
                    {pillar.description}
                  </p>
                </div>

                {pillar.specs.length > 0 && (
                  <div className="pt-4 border-t border-stone-200/70 dark:border-[#2E2A27] flex flex-wrap gap-2">
                    {pillar.specs.map((spec, sIdx) => (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-stone-100/90 dark:bg-[#141211] border border-stone-200/60 dark:border-[#2E2A27] text-[11px] font-sans font-medium text-stone-700 dark:text-stone-300"
                        style={{ hyphens: "manual", wordBreak: "normal" }}
                        lang={isId ? "id" : "en"}
                      >
                        <CheckCircle2 className="w-3 h-3 text-[#8f663c] dark:text-[#e9bf93] shrink-0" />
                        <span>{hyphenateText(spec)}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}

export default AboutPillarsGrid;

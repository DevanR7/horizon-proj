"use client";

import React from "react";
import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowRight, CheckCircle2, Search, Code, Zap, Rocket, Layers } from "lucide-react";

export interface ProcessStepItem {
  id: number;
  stepNumber: string;
  title: string;
  titleId?: string | null;
  phase: string;
  phaseId?: string | null;
  description: string;
  descriptionId?: string | null;
  deliverable: string;
  deliverableId?: string | null;
  tags?: string | null;
  tagsId?: string | null;
  iconName?: string | null;
  order: number;
}

export interface AboutProcessSectionProps {
  steps?: ProcessStepItem[];
}

const STEP_ICONS: Record<string, any> = {
  Search,
  Code,
  Zap,
  Rocket,
  Layers,
};

export function AboutProcessSection({ steps = [] }: AboutProcessSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  if (!steps || steps.length === 0) return null;

  return (
    <section className="w-full my-12 sm:my-20">
      {/* Section Header */}
      <ScrollReveal direction="up" distance={16} delay={0}>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <div className="mb-2">
              <span className="font-geist font-semibold text-[11px] sm:text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-[0.2em]">
                {isId ? "Metodologi Eksekusi" : "Execution Lifecycle"}
              </span>
            </div>
            <h2 className="font-geist text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#1e1b19] dark:text-[#F5F2EB] mb-2.5">
              {isId ? "Bagaimana Saya Merancang & Membangun Sistem" : "How I Architect & Deliver Systems"}
            </h2>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light max-w-2xl leading-relaxed">
              {isId
                ? "Kerangka kerja terstruktur berbasis pencapaian terukur yang menghubungkan analisis sistem, rekayasa kode, dan optimasi traksi bisnis."
                : "A disciplined 4-stage framework bridging systems analysis, modern web engineering, and data-backed growth marketing."}
            </p>
          </div>

          <Link
            href="/process"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-[#1C1917] dark:hover:bg-[#252220] border border-stone-200/90 dark:border-[#2E2A27] text-stone-700 dark:text-stone-200 text-xs font-sans font-medium transition-all group shrink-0"
          >
            <span>{isId ? "Lihat Alur Kerja Lengkap" : "Explore Interactive Process"}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </ScrollReveal>

      {/* Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map((step, idx) => {
          const title = (isId && step.titleId) || step.title;
          const phase = (isId && step.phaseId) || step.phase;
          const description = (isId && step.descriptionId) || step.description;
          const deliverable = (isId && step.deliverableId) || step.deliverable;
          const tags = ((isId && step.tagsId) || step.tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);

          const IconComp = (step.iconName && STEP_ICONS[step.iconName]) || Layers;

          return (
            <ScrollReveal
              key={step.id || idx}
              direction="up"
              distance={20}
              delay={idx * 80}
              className="h-full"
            >
              <div className="p-6 rounded-2xl bg-white/80 dark:bg-[#1C1917]/75 backdrop-blur-md border border-stone-200/80 dark:border-[#2E2A27] shadow-sm hover:border-[#C29B72]/50 transition-all duration-300 flex flex-col justify-between h-full group hover:-translate-y-1">
                <div>
                  {/* Step Number + Icon Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-[#8f663c] dark:text-[#e9bf93] px-2.5 py-1 rounded-full bg-[#C29B72]/10 border border-[#C29B72]/20">
                      {step.stepNumber || `0${idx + 1}`}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-stone-100 dark:bg-[#141211] border border-stone-200/60 dark:border-[#2E2A27] flex items-center justify-center text-stone-500 dark:text-stone-400 group-hover:text-[#8f663c] dark:group-hover:text-[#e9bf93] transition-colors">
                      <IconComp className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Phase Eyebrow */}
                  <span className="font-mono text-[10px] uppercase text-stone-400 dark:text-stone-500 tracking-wider block mb-1.5">
                    {phase}
                  </span>

                  {/* Step Title */}
                  <h3 className="font-geist text-base sm:text-lg font-semibold text-[#1e1b19] dark:text-[#F5F2EB] mb-2 leading-snug">
                    {title}
                  </h3>

                  {/* Step Description */}
                  <p className="text-xs text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light mb-4">
                    {description}
                  </p>
                </div>

                {/* Deliverable & Tags */}
                <div>
                  {deliverable && (
                    <div className="pt-3 border-t border-stone-100 dark:border-[#252220] mb-3">
                      <div className="flex items-start gap-1.5 text-[11px] font-sans font-medium text-stone-700 dark:text-stone-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#8f663c] dark:text-[#e9bf93] shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{deliverable}</span>
                      </div>
                    </div>
                  )}

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {tags.slice(0, 3).map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 rounded-full bg-stone-100/80 dark:bg-[#141211] text-[10px] font-mono text-stone-500 dark:text-stone-400 border border-stone-200/50 dark:border-[#2E2A27]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}

export default AboutProcessSection;

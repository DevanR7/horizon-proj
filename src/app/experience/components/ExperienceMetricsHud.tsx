"use client";

import React from "react";
import { BriefcaseBusiness, GraduationCap, Clock, Building2 } from "lucide-react";
import { useLanguage, T } from "@/context/LanguageContext";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import type { ExperienceItemDTO } from "../types";

export interface ExperienceMetricsHudProps {
  workExperiencesCount: number;
  educationExperiencesCount: number;
  spanText: string;
  latestRole: ExperienceItemDTO | null;
}

export function ExperienceMetricsHud({
  workExperiencesCount,
  educationExperiencesCount,
  spanText,
  latestRole,
}: ExperienceMetricsHudProps) {
  const { language } = useLanguage();

  return (
    <ScrollReveal direction="up" distance={16} delay={60}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-12">
        {/* Metric 1: Work Roles */}
        <div className="min-w-0 p-5 sm:p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/40 backdrop-blur-md border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col justify-between hover:border-rose-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
              <T k="expPage.rolesCount" fallback="Work Roles" />
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <BriefcaseBusiness className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-geist text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tabular-nums">
              {workExperiencesCount}
            </span>
            <span className="text-xs text-zinc-500">
              {language === "id" ? "Posisi Industri" : "Production Roles"}
            </span>
          </div>
        </div>

        {/* Metric 2: Academic Degrees */}
        <div className="min-w-0 p-5 sm:p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/40 backdrop-blur-md border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col justify-between hover:border-sky-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
              <T k="expPage.degreesCount" fallback="Academic Degrees" />
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-geist text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tabular-nums">
              {educationExperiencesCount}
            </span>
            <span className="text-xs text-zinc-500">
              {language === "id" ? "Institusi Terdaftar" : "Institutions"}
            </span>
          </div>
        </div>

        {/* Metric 3: Career Span */}
        <div className="min-w-0 p-5 sm:p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/40 backdrop-blur-md border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col justify-between hover:border-sky-500/40 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
              <T k="expPage.careerSpan" fallback="Track Record Span" />
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-geist text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
              {spanText}
            </span>
          </div>
        </div>

        {/* Metric 4: Latest Production Role */}
        <div className="min-w-0 p-5 sm:p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/40 backdrop-blur-md border border-zinc-200/70 dark:border-white/[0.06] shadow-xs flex flex-col justify-between hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
              <T k="expPage.latestRoleLabel" fallback="Peran Terkini" />
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              {latestRole?.isCurrent ? (
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              ) : (
                <Building2 className="w-4 h-4" />
              )}
            </div>
          </div>
          <div className="min-w-0">
            <div
              className="font-geist text-base sm:text-lg font-bold text-zinc-900 dark:text-white truncate"
              title={latestRole?.position || "Full-Stack Developer"}
            >
              {latestRole?.position || "Full-Stack Developer"}
            </div>
            <div
              className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold truncate mt-0.5"
              title={latestRole?.institution || "UD. Trois Dinamika"}
            >
              {latestRole?.institution || "UD. Trois Dinamika"}
            </div>
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}

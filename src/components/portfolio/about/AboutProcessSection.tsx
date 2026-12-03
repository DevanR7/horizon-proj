"use client";

import React from "react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { useLanguage } from "@/context/LanguageContext";
import { parseStepPreviewData } from "@/app/process/components/step-helpers";

export interface ProcessStepItem {
  id?: number | string;
  stepNumber: string;
  title: string;
  titleId?: string | null;
  phase: string;
  phaseId?: string | null;
  description?: string;
  descriptionId?: string | null;
  desc?: string;
  descId?: string | null;
  deliverable: string;
  deliverableId?: string | null;
  tags?: string | null;
  tagsId?: string | null;
  iconName?: string | null;
  previewData?: string | null;
  previewType?: string | null;
  order?: number;
}

export interface AboutProcessSectionProps {
  steps?: ProcessStepItem[];
}

export function AboutProcessSection({ steps = [] }: AboutProcessSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  if (!steps || steps.length === 0) return null;

  return (
    <section id="process" className="w-full my-16 sm:my-28 scroll-mt-24">
      {/* 1. Clean Editorial Section Header */}
      <ScrollReveal direction="up" distance={16} delay={0}>
        <div className="mb-10 sm:mb-14">
          <div className="mb-2.5">
            <span className="font-geist font-semibold text-[11px] sm:text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider">
              {isId ? "Alur Kerja & Disiplin Eksekusi" : "Workflow & Execution Discipline"}
            </span>
          </div>
          <h2 className="font-geist text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-3">
            {isId ? "Cara Saya Menganalisis, Merancang & Menuntaskan Sistem" : "How I Analyze, Architect & Deliver Systems"}
          </h2>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light max-w-3xl leading-relaxed">
            {isId
              ? "Pendekatan 4 tahap yang bertumpu pada verifikasi akurasi data, pemodelan relasional yang rapi, kejelasan antarmuka, dan pengujian menyeluruh hingga tuntas."
              : "A 4-stage workflow grounded in data verification before decisions, normalized relational design, clear user interfaces, and thorough automated verification."}
          </p>
        </div>
      </ScrollReveal>

      {/* 2. Distilled, Grounded Process Timeline (100% Data-Driven from DB) */}
      <div className="divide-y divide-slate-200 dark:divide-stone-800 border-t border-slate-200 dark:border-stone-800">
        {steps.map((step, idx) => {
          const title = (isId && step.titleId) || step.title;
          const desc =
            (isId && (step.descriptionId || step.descId)) ||
            step.description ||
            step.desc ||
            "";
          const deliverable = (isId && step.deliverableId) || step.deliverable;
          const tagsStr = (isId && step.tagsId) || step.tags;
          const tagsList = tagsStr
            ? tagsStr
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            : [];

          const parsed = parseStepPreviewData(step.previewData);
          const practices =
            isId && parsed?.practicesId && Array.isArray(parsed.practicesId)
              ? parsed.practicesId
              : parsed?.practices && Array.isArray(parsed.practices)
              ? parsed.practices
              : [];

          return (
            <ScrollReveal
              key={step.stepNumber || idx}
              direction="up"
              distance={16}
              delay={idx * 40}
            >
              <article className="py-10 sm:py-14 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
                {/* Left Column: Stage Label, Title, Description, and Deliverable (5 Cols) */}
                <div className="md:col-span-5 space-y-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      {isId ? `Tahap ${idx + 1} dari ${steps.length}` : `Stage ${idx + 1} of ${steps.length}`}
                    </span>
                  </div>

                  <h3 className="font-geist text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-stone-100 leading-snug">
                    {title}
                  </h3>

                  <RichTextContent
                    content={desc}
                    defaultAlign="left"
                    hyphenatePlain={false}
                    className="text-sm text-slate-600 dark:text-stone-300 font-light leading-relaxed"
                  />

                  {/* Clean Deliverable Section */}
                  {deliverable && (
                    <div className="pt-4 border-t border-slate-100 dark:border-stone-800/60 space-y-1">
                      <span className="text-[11px] uppercase tracking-wider font-medium text-slate-400 dark:text-stone-500 block">
                        {isId ? "Hasil Luaran (Deliverable):" : "Verified Deliverable:"}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 dark:text-stone-100">
                        {deliverable}
                      </p>
                    </div>
                  )}
                </div>

                {/* Right Column: Key Activities & Scope Tags (7 Cols) */}
                <div className="md:col-span-7 space-y-6 md:pl-4">
                  {/* Activities List from DB */}
                  {practices.length > 0 && (
                    <div className="space-y-3">
                      <span className="text-[11px] uppercase tracking-wider font-medium text-slate-400 dark:text-stone-500 block">
                        {isId ? "Aktivitas & Standar Eksekusi" : "Key Execution Practices"}
                      </span>
                      <ul className="space-y-2.5">
                        {practices.map((practice: string, pIdx: number) => (
                          <li
                            key={pIdx}
                            className="flex items-start gap-3 text-sm text-slate-700 dark:text-stone-300 leading-relaxed"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500/70 dark:bg-sky-400/70 shrink-0 mt-2" />
                            <span>{practice}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tags / Focus Stack from DB */}
                  {tagsList.length > 0 && (
                    <div className="pt-4 border-t border-slate-100 dark:border-stone-800/60 space-y-2">
                      <span className="text-[11px] uppercase tracking-wider font-medium text-slate-400 dark:text-stone-500 block">
                        {isId ? "Ruang Lingkup & Fokus Teknis" : "Scope & Methodology"}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {tagsList.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-1 rounded text-xs bg-slate-100 dark:bg-stone-900 text-slate-700 dark:text-stone-300 border border-slate-200/60 dark:border-stone-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}

export default AboutProcessSection;

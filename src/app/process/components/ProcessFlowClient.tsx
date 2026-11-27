"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import type { ProcessFlowStep, ProcessFlowClientProps } from "../types";
import { ProcessHeroHeader } from "./ProcessHeroHeader";
import { ProcessBottomCta } from "./ProcessBottomCta";
import { parseStepPreviewData } from "./step-helpers";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { RichTextContent } from "@/components/ui/RichTextContent";

export type { ProcessFlowStep };

export function ProcessFlowClient({ steps, header }: ProcessFlowClientProps) {
  const { language, t } = useLanguage();
  const isId = language === "id";

  const activeTag = isId
    ? header?.tagId || header?.tag || t.processPage.tag
    : header?.tag || t.processPage.tag;
  const activeHeading = isId
    ? header?.headingId || header?.heading || t.processPage.heading
    : header?.heading || t.processPage.heading;
  const activeDesc = isId
    ? header?.subheadingId || header?.subheading || t.processPage.desc
    : header?.subheading || t.processPage.desc;

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 font-sans">
      {/* 1. Header Section */}
      <ProcessHeroHeader
        activeTag={activeTag}
        activeHeading={activeHeading}
        activeDesc={activeDesc}
      />

      {/* 2. Simple, Grounded Timeline Flow (Direct from DB, Zero Fluff) */}
      <div className="divide-y divide-slate-200 dark:divide-stone-800 border-t border-slate-200 dark:border-stone-800 mt-12 sm:mt-16">
        {steps.map((step, idx) => {
          const title = isId && step.titleId ? step.titleId : step.title;
          const desc = isId && step.descId ? step.descId : step.desc;
          const deliverable = isId && step.deliverableId ? step.deliverableId : step.deliverable;
          const tagsStr = isId && step.tagsId ? step.tagsId : step.tags;
          const tagsList = tagsStr
            ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean)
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
              <article className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
                {/* Left Column: Stage Number, Title, Description, and Deliverable (5 Cols) */}
                <div className="md:col-span-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
                      [{step.stepNumber}]
                    </span>
                    <span className="font-geist font-semibold text-[11px] uppercase tracking-wider text-slate-400 dark:text-stone-500">
                      STAGE {idx + 1} OF {steps.length}
                    </span>
                  </div>

                  <h2 className="font-geist text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-stone-100 leading-snug">
                    {title}
                  </h2>

                  <RichTextContent
                    content={desc}
                    defaultAlign="left"
                    hyphenatePlain={false}
                    className="text-sm sm:text-base text-slate-600 dark:text-stone-300 font-light leading-relaxed"
                  />

                  {/* Clean Deliverable Section */}
                  {deliverable && (
                    <div className="pt-4 border-t border-slate-100 dark:border-stone-800/60 space-y-1">
                      <span className="font-geist font-semibold text-[11px] uppercase tracking-wider text-slate-400 dark:text-stone-500 block">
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
                      <span className="font-geist font-semibold text-[11px] uppercase tracking-wider text-slate-400 dark:text-stone-500 block">
                        {isId ? "Aktivitas & Standar Eksekusi" : "Key Execution Practices"}
                      </span>
                      <ul className="space-y-2.5">
                        {practices.map((practice: string, pIdx: number) => (
                          <li
                            key={pIdx}
                            className="flex items-start gap-3 text-sm text-slate-700 dark:text-stone-300 leading-relaxed"
                          >
                            <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 shrink-0 mt-0.5">
                              0{pIdx + 1}.
                            </span>
                            <span>{practice}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tags / Focus Stack from DB */}
                  {tagsList.length > 0 && (
                    <div className="pt-4 border-t border-slate-100 dark:border-stone-800/60 space-y-2">
                      <span className="font-geist font-semibold text-[11px] uppercase tracking-wider text-slate-400 dark:text-stone-500 block">
                        {isId ? "Ruang Lingkup & Fokus Teknis" : "Scope & Methodology"}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {tagsList.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2.5 py-1 rounded text-xs font-geist font-medium bg-slate-100 dark:bg-stone-900 text-slate-700 dark:text-stone-300 border border-slate-200/60 dark:border-stone-800"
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

      {/* 3. Bottom Works in Action CTA */}
      <ProcessBottomCta isId={isId} />
    </div>
  );
}

export default ProcessFlowClient;

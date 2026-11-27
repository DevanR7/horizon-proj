"use client";

import { motion } from "motion/react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Trans, useLanguage } from "@/context/LanguageContext";
import type { ProcessFlowStep } from "../types";
import { getStepIcon, parseStepPreviewData } from "./step-helpers";
import { DynamicSpecDisplay } from "./DynamicSpecDisplay";

interface ProcessRoadmapGridProps {
  steps: ProcessFlowStep[];
  isId: boolean;
  setActiveTab: (tab: string) => void;
}

export function ProcessRoadmapGrid({
  steps,
  isId,
  setActiveTab,
}: ProcessRoadmapGridProps) {
  const { t } = useLanguage();

  return (
    <motion.div
      key="all-phases-view"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 relative"
    >
      {steps.map((step, idx) => {
        const Icon = getStepIcon(step.iconName, step.stepNumber);
        const title = isId && step.titleId ? step.titleId : step.title;
        const phase = isId && step.phaseId ? step.phaseId : step.phase;
        const desc = isId && step.descId ? step.descId : step.desc;
        const deliverable = isId && step.deliverableId ? step.deliverableId : step.deliverable;
        const tagsStr = isId && step.tagsId ? step.tagsId : step.tags;
        const tagsList = tagsStr
          ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean)
          : [];
        const parsedPreview = parseStepPreviewData(step.previewData);

        return (
          <div
            key={step.stepNumber || idx}
            className="rounded-3xl p-7 sm:p-8 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/5 transition-all flex flex-col justify-between group"
          >
            <div className="space-y-5">
              {/* Step Number & Phase Label */}
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-2xl sm:text-3xl font-bold text-sky-600 dark:text-sky-400 tracking-tight">
                  {step.stepNumber}
                </span>
                <span className="font-geist text-[11px] tracking-wider uppercase text-stone-400 dark:text-stone-500 font-semibold">
                  {phase}
                </span>
              </div>

              {/* Title & Icon */}
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/25 shrink-0 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-geist text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {title}
                </h2>
              </div>

              {/* Description */}
              <p className="text-sm text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed">
                {desc}
              </p>

              {/* Methodology Tags */}
              {tagsList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tagsList.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-0.5 rounded-md text-[10px] font-geist font-medium tracking-wide bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-stone-600 dark:text-stone-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Dynamic Technical Specifications / Live DB Artifact (if present) */}
              {parsedPreview && (
                <div className="pt-2">
                  <DynamicSpecDisplay data={parsedPreview} isId={isId} />
                </div>
              )}
            </div>

            {/* Card Bottom: Deliverable Box & Direct Deep-Dive Action */}
            <div className="pt-5 mt-6 border-t border-slate-200/60 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
                <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0" />
                <span className="truncate">
                  <span className="text-stone-400 dark:text-stone-500 font-geist">
                    <Trans>{t.processPage.deliverableLabel}</Trans>
                  </span>{" "}
                  <span className="font-medium text-slate-900 dark:text-slate-100">{deliverable}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab(step.stepNumber)}
                aria-label={`${isId ? "Detail fase" : "Explore phase"} ${step.stepNumber}: ${title}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors shrink-0 cursor-pointer min-h-[44px] sm:min-h-0 py-2 sm:py-0"
              >
                <span>{isId ? "Detail Fase" : "Explore Phase"}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}

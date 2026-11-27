"use client";

import { motion } from "motion/react";
import { ArrowLeft, CheckCircle2, Workflow, ChevronLeft, ChevronRight } from "lucide-react";
import { Trans, useLanguage } from "@/context/LanguageContext";
import type { ProcessFlowStep } from "../types";
import { parseStepPreviewData } from "./step-helpers";
import { DynamicSpecDisplay } from "./DynamicSpecDisplay";

interface ProcessPhaseDeepDiveProps {
  activeStep: ProcessFlowStep;
  activeStepIdx: number;
  steps: ProcessFlowStep[];
  isId: boolean;
  setActiveTab: (tab: string) => void;
}

export function ProcessPhaseDeepDive({
  activeStep,
  activeStepIdx,
  steps,
  isId,
  setActiveTab,
}: ProcessPhaseDeepDiveProps) {
  const { t } = useLanguage();

  return (
    <motion.div
      key={`single-phase-${activeStep.stepNumber}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="p-6 sm:p-10 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-8"
    >
      {/* Top Navigation Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200/70 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer min-h-[44px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isId ? "Kembali ke Seluruh Alur" : "Back to Full Roadmap"}</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Previous Step Button */}
          {activeStepIdx > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab(steps[activeStepIdx - 1].stepNumber)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-xs font-medium text-stone-700 dark:text-stone-300 hover:border-sky-500/40 transition-all cursor-pointer min-h-[44px] sm:min-h-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{steps[activeStepIdx - 1].stepNumber}</span>
            </button>
          )}

          {/* Next Step Button */}
          {activeStepIdx < steps.length - 1 && (
            <button
              type="button"
              onClick={() => setActiveTab(steps[activeStepIdx + 1].stepNumber)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-xs hover:bg-slate-800 dark:hover:bg-slate-100 transition-all inline-flex items-center gap-1.5 cursor-pointer min-h-[44px] sm:min-h-0"
            >
              <span>{isId ? "Fase Selanjutnya" : "Next Phase"}</span>
              <span>({steps[activeStepIdx + 1].stepNumber})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2-Column Deep Dive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Scope, Narrative & Methodology (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-3xl sm:text-4xl font-bold text-sky-600 dark:text-sky-400">
                {activeStep.stepNumber}
              </span>
              <span className="font-geist text-xs tracking-wider uppercase text-stone-400 dark:text-stone-500 font-semibold">
                {isId && activeStep.phaseId ? activeStep.phaseId : activeStep.phase}
              </span>
            </div>

            <h2 className="font-geist text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {isId && activeStep.titleId ? activeStep.titleId : activeStep.title}
            </h2>
          </div>

          <p className="text-base text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed">
            {isId && activeStep.descId ? activeStep.descId : activeStep.desc}
          </p>

          {/* Deliverable Box */}
          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/25 space-y-1">
            <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-semibold text-xs font-geist">
              <CheckCircle2 className="w-4 h-4" />
              <span><Trans>{t.processPage.deliverableLabel}</Trans></span>
            </div>
            <div className="font-bold text-sm text-slate-900 dark:text-slate-100 pl-6">
              {isId && activeStep.deliverableId ? activeStep.deliverableId : activeStep.deliverable}
            </div>
          </div>

          {/* Methodology & Tooling Chips */}
          {(() => {
            const tagsStr = isId && activeStep.tagsId ? activeStep.tagsId : activeStep.tags;
            const tags = tagsStr ? tagsStr.split(",").map((s) => s.trim()).filter(Boolean) : [];
            if (!tags.length) return null;
            return (
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-geist uppercase tracking-wider text-stone-400 block font-semibold">
                  <Trans>{t.processPage.methodologyLabel}</Trans>
                </span>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg text-xs font-geist bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-stone-700 dark:text-stone-300 font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Right Column: Development Workflow & Engineering Practices (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200/70 dark:border-slate-800">
              <span className="font-geist text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-2 uppercase tracking-wider">
                <Workflow className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>{isId ? "Aktivitas & Standar Eksekusi" : "Key Activities & Practices"}</span>
              </span>
            </div>

            {activeStep.previewData ? (
              <DynamicSpecDisplay
                data={parseStepPreviewData(activeStep.previewData)}
                isId={isId}
                deepDive={true}
              />
            ) : (
              <div className="py-6 text-center text-stone-500 text-xs font-light">
                {isId
                  ? "Fase ini dijalankan dengan standar rekayasa bersih, teruji, dan terdokumentasi rapi."
                  : "This phase is executed with clean, tested, and thoroughly documented engineering standards."}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

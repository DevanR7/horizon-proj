"use client";

import { motion } from "motion/react";
import { ArrowLeft, CheckCircle2, Workflow } from "lucide-react";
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
      className="p-6 sm:p-10 rounded-3xl bg-white/90 dark:bg-[#1C1917]/85 backdrop-blur-xl border border-stone-200/80 dark:border-[#2E2A27] shadow-sm space-y-8"
    >
      {/* Top Navigation Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-200/70 dark:border-[#2E2A27]">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-[#8f663c] dark:hover:text-[#e9bf93] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{isId ? "← Kembali ke Seluruh Alur" : "← Back to Full Roadmap"}</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Previous Step Button */}
          {activeStepIdx > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab(steps[activeStepIdx - 1].stepNumber)}
              className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-[#141211] border border-stone-200/80 dark:border-[#2E2A27] text-xs font-medium text-stone-700 dark:text-stone-300 hover:border-[#C29B72]/40 transition-all cursor-pointer"
            >
              ← {steps[activeStepIdx - 1].stepNumber}
            </button>
          )}

          {/* Next Step Button */}
          {activeStepIdx < steps.length - 1 && (
            <button
              type="button"
              onClick={() => setActiveTab(steps[activeStepIdx + 1].stepNumber)}
              className="px-3 py-1.5 rounded-xl bg-[#C29B72] text-[#141211] text-xs font-semibold shadow-xs hover:bg-[#d4ad84] transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isId ? "Fase Selanjutnya" : "Next Phase"}</span>
              <span>({steps[activeStepIdx + 1].stepNumber}) →</span>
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
              <span className="font-geist text-4xl sm:text-5xl font-black text-[#8f663c] dark:text-[#e9bf93]">
                {activeStep.stepNumber}
              </span>
              <span className="font-geist font-semibold text-xs tracking-wider uppercase text-[#8f663c] dark:text-[#e9bf93] bg-[#C29B72]/10 dark:bg-[#C29B72]/15 px-3 py-1 rounded-md border border-[#C29B72]/30 dark:border-[#C29B72]/40">
                {isId && activeStep.phaseId ? activeStep.phaseId : activeStep.phase}
              </span>
            </div>

            <h2 className="font-geist text-2xl sm:text-3xl font-bold text-[#1e1b19] dark:text-[#F5F2EB]">
              {isId && activeStep.titleId ? activeStep.titleId : activeStep.title}
            </h2>
          </div>

          <p className="text-base text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed">
            {isId && activeStep.descId ? activeStep.descId : activeStep.desc}
          </p>

          {/* Deliverable Box */}
          <div className="p-4 rounded-2xl bg-[#C29B72]/10 border border-[#C29B72]/25 space-y-1">
            <div className="flex items-center gap-2 text-[#8f663c] dark:text-[#e9bf93] font-semibold text-xs font-geist">
              <CheckCircle2 className="w-4 h-4" />
              <span><Trans>{t.processPage.deliverableLabel}</Trans></span>
            </div>
            <div className="font-bold text-sm text-[#1e1b19] dark:text-[#F5F2EB] pl-6">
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
                <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 block font-medium">
                  <Trans>{t.processPage.methodologyLabel}</Trans>
                </span>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg text-xs font-mono bg-stone-100 dark:bg-[#141211] border border-stone-200/80 dark:border-[#2E2A27] text-stone-700 dark:text-stone-300 font-medium"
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
          <div className="p-6 rounded-2xl bg-white/80 dark:bg-[#1C1917]/80 border border-stone-200/80 dark:border-[#2E2A27] shadow-xs">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-200/70 dark:border-[#2E2A27]">
              <span className="font-geist text-xs font-semibold text-[#8f663c] dark:text-[#e9bf93] flex items-center gap-2 uppercase tracking-wider">
                <Workflow className="w-4 h-4" />
                <span>{isId ? "Alur & Praktik Rekayasa" : "Development Workflow & Practices"}</span>
              </span>
              <span className="text-[10px] font-mono text-[#8f663c] dark:text-[#e9bf93] font-bold px-2 py-0.5 rounded-md bg-[#C29B72]/10 border border-[#C29B72]/20">
                Phase {activeStep.stepNumber} Verified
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

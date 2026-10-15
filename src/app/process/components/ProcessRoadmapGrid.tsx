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
            className="rounded-3xl p-7 sm:p-8 bg-white/90 dark:bg-[#1C1917]/80 backdrop-blur-xl border border-stone-200/80 dark:border-[#2E2A27] shadow-sm hover:border-[#C29B72]/50 hover:shadow-lg hover:shadow-[#C29B72]/5 transition-all flex flex-col justify-between group"
          >
            <div className="space-y-5">
              {/* Step Number & Phase Badge */}
              <div className="flex items-center justify-between gap-3">
                <span className="font-geist text-3xl sm:text-4xl font-extrabold text-[#8f663c] dark:text-[#e9bf93] tracking-tight">
                  {step.stepNumber}
                </span>
                <span className="font-geist font-semibold text-[11px] tracking-wider uppercase text-[#8f663c] dark:text-[#e9bf93] bg-[#C29B72]/10 dark:bg-[#C29B72]/15 px-3 py-1 rounded-md border border-[#C29B72]/30 dark:border-[#C29B72]/40 shadow-2xs">
                  {phase}
                </span>
              </div>

              {/* Title & Icon */}
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#C29B72]/10 text-[#8f663c] dark:text-[#e9bf93] border border-[#C29B72]/25 shrink-0 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-geist text-xl sm:text-2xl font-bold text-[#1e1b19] dark:text-[#F5F2EB] leading-snug">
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
                      className="px-2.5 py-0.5 rounded-md text-[10px] font-mono tracking-wide bg-stone-100 dark:bg-[#141211] border border-stone-200/80 dark:border-[#2E2A27] text-stone-600 dark:text-stone-300"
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
            <div className="pt-5 mt-6 border-t border-stone-200/60 dark:border-[#2E2A27] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
                <CheckCircle2 className="w-4 h-4 text-[#C29B72] shrink-0" />
                <span className="truncate">
                  <span className="text-stone-400 dark:text-stone-500 font-geist">
                    <Trans>{t.processPage.deliverableLabel}</Trans>
                  </span>{" "}
                  <span className="font-medium text-[#1e1b19] dark:text-[#F5F2EB]">{deliverable}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab(step.stepNumber)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f663c] dark:text-[#e9bf93] hover:text-[#C29B72] dark:hover:text-[#f5d5b3] transition-colors shrink-0 cursor-pointer"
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

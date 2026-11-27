"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Workflow,
  Sparkles,
  Command,
  Layers,
  Code,
  Rocket,
  Search,
} from "lucide-react";
import type { ProcessFlowStep } from "../types";
import { getStepIcon, parseStepPreviewData } from "./step-helpers";
import { ProcessSpotlightCard } from "./ProcessSpotlightCard";
import { ProcessArtifactCanvas } from "./ProcessArtifactCanvas";
import { DynamicSpecDisplay } from "./DynamicSpecDisplay";
import { RichTextContent } from "@/components/ui/RichTextContent";

interface ProcessStudioViewProps {
  steps: ProcessFlowStep[];
  activeStepNumber: string;
  onSelectStep: (stepNumber: string) => void;
  isId: boolean;
}

export function ProcessStudioView({
  steps,
  activeStepNumber,
  onSelectStep,
  isId,
}: ProcessStudioViewProps) {
  const activeStep = steps.find((s) => s.stepNumber === activeStepNumber) || steps[0];
  const activeIndex = steps.findIndex((s) => s.stepNumber === activeStep.stepNumber);

  // Keyboard navigation: 1-4 keys and Up/Down arrow keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key >= "1" && e.key <= String(steps.length)) {
        const targetIdx = parseInt(e.key, 10) - 1;
        if (steps[targetIdx]) {
          onSelectStep(steps[targetIdx].stepNumber);
        }
      } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        if (activeIndex < steps.length - 1) {
          onSelectStep(steps[activeIndex + 1].stepNumber);
        }
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        if (activeIndex > 0) {
          onSelectStep(steps[activeIndex - 1].stepNumber);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, steps, onSelectStep]);

  const activeTitle = isId && activeStep.titleId ? activeStep.titleId : activeStep.title;
  const activePhase = isId && activeStep.phaseId ? activeStep.phaseId : activeStep.phase;
  const activeDesc = isId && activeStep.descId ? activeStep.descId : activeStep.desc;
  const activeDeliverable = isId && activeStep.deliverableId ? activeStep.deliverableId : activeStep.deliverable;
  const parsedPreview = parseStepPreviewData(activeStep.previewData);
  const tagsStr = isId && activeStep.tagsId ? activeStep.tagsId : activeStep.tags;
  const tagsList = tagsStr ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start py-4">
      {/* ─── Left Column: Vertical Stepper Navigation (5 Cols) ─── */}
      <div className="lg:col-span-5 space-y-4">
        {/* Helper Badge: Keyboard Hotkeys */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-1.5">
            <Command className="w-3.5 h-3.5 text-sky-500" />
            <span>{isId ? "Pintasan Keyboard:" : "Keyboard Hotkeys:"}</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-700 dark:text-slate-300 font-bold">1</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-700 dark:text-slate-300 font-bold">2</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-700 dark:text-slate-300 font-bold">3</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-700 dark:text-slate-300 font-bold">4</kbd>
            <span className="text-slate-500 dark:text-slate-400 text-[10px] ml-1">{isId ? "atau panah" : "or arrows"}</span>
          </div>
        </div>

        {/* Phase List Stepper */}
        <div className="space-y-2.5">
          {steps.map((s, idx) => {
            const isCurrent = s.stepNumber === activeStep.stepNumber;
            const Icon = getStepIcon(s.iconName, s.stepNumber);
            const stepTitle = isId && s.titleId ? s.titleId : s.title;
            const stepPhase = isId && s.phaseId ? s.phaseId : s.phase;
            const stepDeliverable = isId && s.deliverableId ? s.deliverableId : s.deliverable;

            return (
              <button
                key={s.stepNumber}
                type="button"
                onClick={() => onSelectStep(s.stepNumber)}
                className={`w-full text-left p-4 sm:p-5 rounded-2xl transition-all duration-200 border cursor-pointer relative overflow-hidden flex items-start gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isCurrent
                    ? "bg-white dark:bg-slate-900 border-sky-500/70 shadow-md shadow-sky-500/5 ring-1 ring-sky-500/30"
                    : "bg-white/60 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/80 hover:bg-white dark:hover:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                {/* Active Indicator Bar */}
                {isCurrent && (
                  <motion.div
                    layoutId="active-studio-phase-bar"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute left-0 top-0 bottom-0 w-1.5 bg-sky-500"
                  />
                )}

                {/* Step Icon & Number */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-sm shrink-0 transition-colors ${
                    isCurrent
                      ? "bg-sky-500 text-white shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700"
                  }`}
                >
                  {s.stepNumber}
                </div>

                {/* Step Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-geist text-[10px] tracking-wider uppercase text-slate-500 dark:text-slate-400 font-semibold">
                      {stepPhase}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      [{idx + 1}/{steps.length}]
                    </span>
                  </div>

                  <h3
                    className={`font-geist text-base font-semibold truncate mt-0.5 ${
                      isCurrent
                        ? "text-slate-900 dark:text-slate-100"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {stepTitle}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                    {stepDeliverable}
                  </p>
                </div>

                <ChevronRight
                  className={`w-4 h-4 mt-2 shrink-0 transition-transform ${
                    isCurrent
                      ? "text-sky-500 translate-x-0.5"
                      : "text-slate-300 dark:text-slate-600"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Right Column: Live Artifact Canvas & Deep Dive (7 Cols) ─── */}
      <div className="lg:col-span-7 space-y-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep.stepNumber}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Live Artifact Terminal Canvas */}
            <ProcessArtifactCanvas step={activeStep} isId={isId} />

            {/* Deep-Dive Narrative Card */}
            <ProcessSpotlightCard className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-slate-800">
                <div className="space-y-0.5">
                  <span className="font-geist text-xs text-sky-600 dark:text-sky-400 font-semibold tracking-wider uppercase">
                    STAGE {activeStep.stepNumber} // {activePhase}
                  </span>
                  <h2 className="font-geist text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {activeTitle}
                  </h2>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-geist bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 font-semibold">
                  ACTIVE STUDIO
                </span>
              </div>

              <RichTextContent
                content={activeDesc}
                defaultAlign="left"
                hyphenatePlain={false}
                className="text-sm text-slate-700 dark:text-slate-300 font-normal leading-relaxed"
              />

              {/* Tags */}
              {tagsList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tagsList.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-0.5 rounded-md text-[10px] font-mono bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Key Practices Breakdown */}
              {parsedPreview && (
                <div className="pt-2">
                  <DynamicSpecDisplay data={parsedPreview} isId={isId} deepDive />
                </div>
              )}
            </ProcessSpotlightCard>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ProcessStudioView;

"use client";

import React, { useState } from "react";
import {
  RotateCcw,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import type { ProcessFlowStep } from "../types";
import { getStepIcon, parseStepPreviewData } from "./step-helpers";
import { DynamicSpecDisplay } from "./DynamicSpecDisplay";

interface ProcessFlipCardProps {
  step: ProcessFlowStep;
  idx: number;
  isId: boolean;
  onSelectStudioPhase?: (stepNumber: string) => void;
  align?: "left" | "right";
}

export function ProcessFlipCard({
  step,
  idx,
  isId,
  onSelectStudioPhase,
  align = "left",
}: ProcessFlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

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

  const handleCardBodyClick = (e: React.MouseEvent) => {
    // Only toggle if not clicking an interactive action (buttons, links, inputs)
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a") || target.closest("input")) {
      return;
    }
    setIsFlipped((prev) => !prev);
  };

  return (
    <article
      className="w-full [perspective:1400px] group/card select-none"
      aria-label={
        isId
          ? `Tahap rekayasa ${step.stepNumber}: ${title}`
          : `Engineering stage ${step.stepNumber}: ${title}`
      }
    >
      {/* ─── 3D Flipping Card Container ─── */}
      <div
        className={`relative w-full min-h-[340px] sm:min-h-[360px] rounded-2xl transition-transform duration-700 [transform-style:preserve-3d] shadow-sm hover:shadow-xl hover:shadow-sky-500/5 transition-shadow ${
          isFlipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        {/* ═══════════════════════════════════════════════════════════
            FRONT FACE: Minimalist, Crisp, High-Contrast Overview
        ═══════════════════════════════════════════════════════════ */}
        <div
          onClick={handleCardBodyClick}
          className="absolute inset-0 w-full h-full [backface-visibility:hidden] rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden cursor-pointer"
        >
          {/* Top Bar: Stage & Flip Button */}
          <div className="relative z-10 flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400 tracking-wider">
                STAGE {step.stepNumber}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="font-geist text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-400 font-semibold">
                {phase}
              </span>
            </div>

            {/* Semantic Accessible Flip Trigger Button */}
            <button
              type="button"
              aria-expanded={isFlipped}
              aria-label={
                isId
                  ? `Lihat spesifikasi teknis tahap ${step.stepNumber}`
                  : `View technical specs for stage ${step.stepNumber}`
              }
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-[11px] font-geist font-medium transition-colors cursor-pointer min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <RotateCcw className="w-3.5 h-3.5 group-hover/card:rotate-180 transition-transform duration-500" />
              <span>{isId ? "Spesifikasi" : "Specs"}</span>
            </button>
          </div>

          {/* Center: Title & Short Narrative */}
          <div className="relative z-10 my-auto py-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/25 shrink-0 group-hover/card:scale-105 transition-transform">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-geist text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                {title}
              </h3>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 font-light leading-relaxed">
              {desc}
            </p>

            {/* Quick Preview Tags */}
            {tagsList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tagsList.slice(0, 3).map((tag, tIdx) => (
                  <span
                    key={tIdx}
                    className="px-2.5 py-0.5 rounded-md text-[10px] font-geist bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Bar: Deliverable Badge & Action Affordance */}
          <div className="relative z-10 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium truncate">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="font-geist text-[11px] text-slate-600 dark:text-slate-400 uppercase font-semibold">
                {isId ? "Luaran:" : "Output:"}
              </span>
              <span className="truncate text-slate-900 dark:text-slate-100 font-semibold">
                {deliverable}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(true);
              }}
              className="text-[11px] font-geist font-medium text-slate-600 dark:text-slate-400 group-hover/card:text-sky-600 dark:group-hover/card:text-sky-400 transition-colors shrink-0 flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 rounded px-1"
            >
              <span>{isId ? "Rincian Teknis" : "Technical Specs"}</span>
              <span className="group-hover/card:translate-x-0.5 transition-transform">→</span>
            </button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════
            BACK FACE: Comprehensive Stage Technical Breakdown
        ═══════════════════════════════════════════════════════════ */}
        <div className="absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl border border-sky-500/40 dark:border-sky-500/30 bg-slate-950 text-slate-100 p-5 sm:p-6 flex flex-col justify-between overflow-hidden shadow-2xl">
          {/* Top Bar: Back header & Flip Back button */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-sky-400 tracking-wider">
                STAGE {step.stepNumber} // SPECS
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-[11px] text-slate-300 font-geist truncate font-medium">
                {title}
              </span>
            </div>

            <button
              type="button"
              aria-label={
                isId
                  ? `Kembali ke ringkasan tahap ${step.stepNumber}`
                  : `Flip back to stage ${step.stepNumber} overview`
              }
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(false);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-[11px] font-geist font-medium transition-colors cursor-pointer min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isId ? "Kembali" : "Flip Back"}</span>
            </button>
          </div>

          {/* Center: Detailed Specifications & Tooling (overscroll-contain prevents mobile scroll trap) */}
          <div className="my-auto py-2 space-y-3 font-sans overflow-y-auto max-h-[260px] scrollbar-thin pr-1 overscroll-contain">
            {parsedPreview && (
              <DynamicSpecDisplay data={parsedPreview} isId={isId} deepDive />
            )}

            {/* Tooling Tags */}
            {tagsList.length > 0 && (
              <div className="pt-2">
                <span className="font-geist text-[10px] text-slate-300 uppercase tracking-wider block mb-1.5 font-semibold">
                  {isId ? "Teknologi & Format Terpakai:" : "Leveraged Tooling & Stack:"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {tagsList.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-0.5 rounded text-[10px] font-geist bg-slate-900 border border-slate-800 text-sky-300 font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Bar: Action to inspect in Studio */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs font-geist">
            <span className="text-[11px] text-slate-400">
              {isId ? "Standar Produksi Teruji" : "Production Grade Standards"}
            </span>

            {onSelectStudioPhase && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStudioPhase(step.stepNumber);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <span>{isId ? "Buka di Studio" : "Open in Studio"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default ProcessFlipCard;

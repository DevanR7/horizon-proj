"use client";

import React from "react";
import {
  CheckCircle2,
  Terminal,
  Workflow,
  Layers,
  ArrowRight,
  ShieldCheck,
  Cpu,
} from "lucide-react";
import type { ProcessFlowStep } from "../types";
import { getStepIcon, parseStepPreviewData } from "./step-helpers";

interface ProcessMatrixViewProps {
  steps: ProcessFlowStep[];
  isId: boolean;
  onSelectStudioPhase?: (stepNumber: string) => void;
}

export function ProcessMatrixView({
  steps,
  isId,
  onSelectStudioPhase,
}: ProcessMatrixViewProps) {
  return (
    <div className="w-full space-y-4 py-4">
      {/* ─── Matrix Header Telemetry Banner ─── */}
      <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-sky-500" />
          <span className="font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            {isId ? "TELEMETRI MATRIKS SIKLUS REKAYASA" : "ENGINEERING LIFECYCLE MATRIX TELEMETRY"}
          </span>
          <span className="text-slate-500 dark:text-slate-400">({steps.length} STAGES ENFORCED)</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-[11px] text-slate-600 dark:text-slate-400">
            {isId ? "STANDAR PRODUKSI TERVERIFIKASI" : "VERIFIED PRODUCTION GATES"}
          </span>
        </div>
      </div>

      {/* ─── Main Telemetry Table ─── */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        {/* Mobile Horizontal Scroll Assist Affordance */}
        <div className="block lg:hidden px-4 py-2 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400 text-center bg-slate-50/50 dark:bg-slate-950/40">
          {isId
            ? "← Geser tabel secara horizontal untuk memeriksa semua kolom →"
            : "← Scroll horizontally to inspect all columns →"}
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-xs border-collapse min-w-[850px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 font-mono text-[11px] text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-semibold w-24">Stage</th>
                <th className="py-3.5 px-4 font-semibold w-48">{isId ? "Fase & Metodologi" : "Phase & Methodology"}</th>
                <th className="py-3.5 px-4 font-semibold">{isId ? "Objektif Inti" : "Core Objective"}</th>
                <th className="py-3.5 px-4 font-semibold w-56">{isId ? "Luaran Terverifikasi (Deliverable)" : "Verified Deliverable"}</th>
                <th className="py-3.5 px-4 font-semibold w-52">{isId ? "Tooling Stack" : "Tooling Stack"}</th>
                <th className="py-3.5 px-4 font-semibold w-48">{isId ? "Kriteria Kelulusan (Gate)" : "Exit Gate Criteria"}</th>
                <th className="py-3.5 px-3 font-semibold text-right w-16">Studio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-sans">
              {steps.map((step, idx) => {
                const Icon = getStepIcon(step.iconName, step.stepNumber);
                const title = isId && step.titleId ? step.titleId : step.title;
                const phase = isId && step.phaseId ? step.phaseId : step.phase;
                const desc = isId && step.descId ? step.descId : step.desc;
                const deliverable = isId && step.deliverableId ? step.deliverableId : step.deliverable;
                const parsed = parseStepPreviewData(step.previewData);
                const tagsStr = isId && step.tagsId ? step.tagsId : step.tags;
                const tagsList = tagsStr ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean) : [];

                return (
                  <tr
                    key={step.stepNumber || idx}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors group"
                  >
                    {/* Stage Number */}
                    <td className="py-4 px-4 font-mono font-bold text-sky-600 dark:text-sky-400 text-sm">
                      {step.stepNumber}
                    </td>

                    {/* Phase & Title */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {title}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                            {phase}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Objective */}
                    <td className="py-4 px-4 text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                      {desc}
                    </td>

                    {/* Deliverable */}
                    <td className="py-4 px-4">
                      <div className="flex items-start gap-1.5 text-slate-900 dark:text-slate-100 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{deliverable}</span>
                      </div>
                    </td>

                    {/* Tooling Tags */}
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1">
                        {tagsList.slice(0, 3).map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Gate Criteria */}
                    <td className="py-4 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      {parsed?.milestone || parsed?.milestoneId ? (
                        <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sky-600 dark:text-sky-400 font-semibold inline-block">
                          {isId && parsed.milestoneId ? parsed.milestoneId : parsed.milestone}
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">{isId ? "Review Peer & QA" : "Peer Review & QA"}</span>
                      )}
                    </td>

                    {/* Studio Link Action */}
                    <td className="py-4 px-3 text-right">
                      {onSelectStudioPhase && (
                        <button
                          type="button"
                          onClick={() => onSelectStudioPhase(step.stepNumber)}
                          title={isId ? `Buka tahap ${step.stepNumber} di Studio Workbench` : `Open stage ${step.stepNumber} in Studio`}
                          aria-label={isId ? `Buka tahap ${step.stepNumber} di Studio Workbench` : `Open stage ${step.stepNumber} in Studio`}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-500 dark:hover:text-white text-slate-600 dark:text-slate-400 transition-colors cursor-pointer inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ProcessMatrixView;

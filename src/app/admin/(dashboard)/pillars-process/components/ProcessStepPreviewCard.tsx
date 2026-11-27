"use client";

import React from "react";
import { Eye, Workflow, CheckCircle2 } from "lucide-react";
import { renderPillarOrStepIcon } from "./iconMap";

interface ProcessStepPreviewCardProps {
  previewTabLang: "en" | "id";
  setPreviewTabLang: (v: "en" | "id") => void;
  stepNumber: string;
  iconName: string;
  currentPreviewPhase: string;
  currentPreviewTitle: string;
  currentPreviewDesc: string;
  currentPreviewTags: string;
  currentPreviewDeliverable: string;
  practiceCategory: string;
  practiceCategoryId: string;
  practicesText: string;
  practicesTextId: string;
  milestone: string;
  milestoneId: string;
}

export function ProcessStepPreviewCard({
  previewTabLang,
  setPreviewTabLang,
  stepNumber,
  iconName,
  currentPreviewPhase,
  currentPreviewTitle,
  currentPreviewDesc,
  currentPreviewTags,
  currentPreviewDeliverable,
  practiceCategory,
  practiceCategoryId,
  practicesText,
  practicesTextId,
  milestone,
  milestoneId,
}: ProcessStepPreviewCardProps) {
  const currentCategory =
    previewTabLang === "id"
      ? practiceCategoryId || "Alur Rekayasa"
      : practiceCategory || "Engineering Workflow";
  const currentMilestone = previewTabLang === "id" ? milestoneId : milestone;
  const currentList = (previewTabLang === "id" ? practicesTextId : practicesText)
    .split("\n")
    .map((l) => l.trim().replace(/^[-*•\d+.]\s*/, ""))
    .filter(Boolean);

  return (
    <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-zinc-400 font-geist text-[10px] uppercase tracking-wider">
          <Eye className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
          <span>Pratinjau Kartu Publik (/process):</span>
        </div>

        <div className="flex items-center gap-1 text-[10px] font-geist">
          <span className="text-zinc-400">Mode Bahasa:</span>
          <button
            type="button"
            onClick={() => setPreviewTabLang("en")}
            className={`px-2 py-0.5 rounded cursor-pointer ${
              previewTabLang === "en"
                ? "bg-[#800020] text-white font-bold"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setPreviewTabLang("id")}
            className={`px-2 py-0.5 rounded cursor-pointer ${
              previewTabLang === "id"
                ? "bg-[#800020] text-white font-bold"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            ID
          </button>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="font-geist text-3xl font-bold text-[#800020] dark:text-[#ffb2b6]">
            {stepNumber || "01"}
          </span>
          <span className="font-geist font-semibold text-[11px] tracking-wider uppercase text-[#800020] dark:text-[#ffb2b6] bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 px-3 py-1 rounded-md">
            {currentPreviewPhase}
          </span>
        </div>

        <h4 className="font-geist text-lg font-semibold text-zinc-900 dark:text-white mb-2 flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40 shrink-0">
            {renderPillarOrStepIcon(iconName, "w-4 h-4")}
          </div>
          <span>{currentPreviewTitle}</span>
        </h4>

        <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans mb-3.5">
          {currentPreviewDesc}
        </p>

        {/* Micro-tags Preview */}
        {currentPreviewTags && (
          <div className="flex flex-wrap gap-1.5 mb-3.5">
            {currentPreviewTags.split(",").map((t, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md text-[10px] font-mono tracking-wide bg-zinc-200/70 dark:bg-white/[0.06] border border-zinc-300/60 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300"
              >
                {t.trim()}
              </span>
            ))}
          </div>
        )}

        {/* Dynamic Real-Time Practices List in Live Preview */}
        {currentList.length > 0 && (
          <div className="p-3.5 rounded-xl bg-white/80 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.06] space-y-2 mb-3.5">
            <div className="flex items-center justify-between text-xs pb-1.5 border-b border-zinc-200/60 dark:border-white/[0.06]">
              <span className="font-geist font-semibold text-[#800020] dark:text-[#ffb2b6] text-[11px] flex items-center gap-1.5 uppercase tracking-wider">
                <Workflow className="w-3.5 h-3.5" />
                <span>{currentCategory}</span>
              </span>
              {currentMilestone && (
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-medium truncate max-w-[200px]">
                  ✓ {currentMilestone}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {currentList.slice(0, 3).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 p-1.5 rounded-lg bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200/50 dark:border-white/[0.04] text-[11px] text-zinc-700 dark:text-zinc-300 leading-snug"
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-mono font-bold">
                    {idx + 1}
                  </div>
                  <span className="flex-1 truncate">{item}</span>
                </div>
              ))}
              {currentList.length > 3 && (
                <div className="text-[10px] text-zinc-400 font-mono text-right pt-0.5">
                  +{currentList.length - 3} praktik lainnya di mode detail...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Deliverable Badge Preview */}
        <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800/80 flex items-center justify-between text-xs font-sans">
          <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              <span className="text-zinc-400">Deliverable:</span>{" "}
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {currentPreviewDeliverable}
              </span>
            </span>
          </div>

          <span className="text-[10px] text-[#800020] dark:text-[#ffb2b6] font-mono px-2 py-0.5 rounded bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40">
            PRACTICES VERIFIED
          </span>
        </div>
      </div>
    </div>
  );
}

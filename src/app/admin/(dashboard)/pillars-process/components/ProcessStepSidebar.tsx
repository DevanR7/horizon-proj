"use client";

import React from "react";
import { CheckCircle2, Info } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ProcessStepPreviewCard } from "./ProcessStepPreviewCard";

interface ProcessStepSidebarProps {
  previewTabLang: "en" | "id";
  setPreviewTabLang: (val: "en" | "id") => void;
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
  progressPercent: number;
  checklist: { label: string; done: boolean }[];
}

export function ProcessStepSidebar({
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
  progressPercent,
  checklist,
}: ProcessStepSidebarProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <div className="lg:col-span-4 flex flex-col gap-6 sticky top-6">
      {/* Live Preview Card */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-5">
        <ProcessStepPreviewCard
          previewTabLang={previewTabLang}
          setPreviewTabLang={setPreviewTabLang}
          stepNumber={stepNumber}
          iconName={iconName}
          currentPreviewPhase={currentPreviewPhase}
          currentPreviewTitle={currentPreviewTitle}
          currentPreviewDesc={currentPreviewDesc}
          currentPreviewTags={currentPreviewTags}
          currentPreviewDeliverable={currentPreviewDeliverable}
          practiceCategory={practiceCategory}
          practiceCategoryId={practiceCategoryId}
          practicesText={practicesText}
          practicesTextId={practicesTextId}
          milestone={milestone}
          milestoneId={milestoneId}
        />
      </div>

      {/* Checklist Kelengkapan Data */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200/80 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            {sDict.dataCompletenessTitle}
          </div>
          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
            {progressPercent}%
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden mb-4">
          <div
            className="bg-emerald-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Checklist items */}
        <div className="space-y-2">
          {checklist.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2.5 text-xs">
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                  item.done
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-200 dark:border-zinc-700"
                }`}
              >
                {item.done ? "✓" : "○"}
              </span>
              <span
                className={
                  item.done
                    ? "text-zinc-700 dark:text-zinc-200"
                    : "text-zinc-400 dark:text-zinc-500"
                }
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tips card */}
      <div className="rounded-2xl bg-sky-500/5 dark:bg-sky-900/10 border border-sky-500/20 p-4 flex gap-3 text-xs text-sky-900 dark:text-sky-200">
        <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>{sDict.tipStepTitle}</strong> {sDict.tipStepDesc}
        </div>
      </div>
    </div>
  );
}


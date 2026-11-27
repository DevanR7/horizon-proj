"use client";

import React from "react";
import { Eye, CheckCircle2, Info } from "lucide-react";
import { sanitizeHtml } from "@/lib/sanitize";
import { useLanguage } from "@/context/LanguageContext";
import { renderPillarOrStepIcon } from "./iconMap";

interface PillarPublishingSidebarProps {
  order: number;
  iconName: string;
  title: string;
  description: string;
  specList: string[];
  checklist: Array<{ label: string; done: boolean }>;
  completedCount: number;
  progressPercent: number;
}

export function PillarPublishingSidebar({
  order,
  iconName,
  title,
  description,
  specList,
  checklist,
  progressPercent,
}: PillarPublishingSidebarProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <div className="lg:col-span-4 flex flex-col gap-6 sticky top-6">
      {/* Live Preview Card */}
      <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200/80 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
            <Eye className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
            {sDict.livePreviewPillarTitle}
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border border-rose-200/80 dark:border-[#800020]/40 font-mono font-medium">
            Order #{order}
          </span>
        </div>

        {/* Rendered Pillar Card mimicking public /about */}
        <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50/70 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shadow-xs">
              {renderPillarOrStepIcon(iconName, "w-5 h-5")}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                {title || sDict.livePreviewPillarDefaultTitle}
              </h4>
              <span className="text-[10px] text-zinc-500 font-mono">
                icon: {iconName || "Cpu"}
              </span>
            </div>
          </div>

          {/* Description preview */}
          <div
            className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(
                description && description !== "<p></p>"
                  ? description
                  : `<p className='italic text-zinc-400'>${sDict.livePreviewPillarPlaceholder}</p>`
              ),
            }}
          />

          {/* Specs Badges Preview */}
          {specList.length > 0 && (
            <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-wrap gap-1.5">
              {specList.map((spec, i) => (
                <span
                  key={i}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Checklist Kelengkapan */}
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

      {/* Guidelines info card */}
      <div className="rounded-2xl bg-rose-50/50 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 p-4 flex gap-3 text-xs text-zinc-900 dark:text-zinc-200">
        <Info className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>{sDict.tipPillarTitle}</strong> {sDict.tipPillarDesc}
        </div>
      </div>
    </div>
  );
}


"use client";

import React from "react";
import { Star, Activity, CheckCircle2 } from "lucide-react";
import { ExpandableCard, Switch, RichTextContent } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { detectHtmlTextAlign, getAlignFlexClasses } from "@/lib/sanitize";
import { cn, stripHtml } from "@/lib/utils";

interface MetricPublishingSidebarProps {
  isFeatured: boolean;
  setIsFeatured: (val: boolean) => void;
  prefix: string;
  formattedVal: string;
  suffix: string;
  label: string;
  order: number;
  numVal: number;
  description: string;
}

export function MetricPublishingSidebar({
  isFeatured,
  setIsFeatured,
  prefix,
  formattedVal,
  suffix,
  label,
  order,
  numVal,
  description,
}: MetricPublishingSidebarProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.metrics;
  const activeAlign = detectHtmlTextAlign(description) || "left";
  const hasDescriptionText = stripHtml(description).trim().length > 0;
  const alignBoxClass = getAlignFlexClasses(activeAlign).container;

  return (
    <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
      {/* Sidebar Card 1: Status & Visibilitas Publik (Switch) */}
      <ExpandableCard
        title={sDict.sidebarStatusTitle}
        description={sDict.sidebarStatusDesc}
        icon={<Star className="w-4 h-4 text-amber-500" />}
        defaultExpanded={true}
      >
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-3">
          <Switch
            checked={isFeatured}
            onChange={setIsFeatured}
            label={sDict.switchActiveLabel}
            description={sDict.switchActiveDesc}
            color="primary"
          />

          <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/60 dark:border-white/5">
            <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">
              {sDict.currentStatusLabel}
            </span>
            {isFeatured ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-geist">
                <CheckCircle2 className="w-3 h-3" />
                {sDict.statusActiveBadge}
              </span>
            ) : (
              <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-geist">
                {sDict.statusHiddenBadge}
              </span>
            )}
          </div>
        </div>
      </ExpandableCard>

      {/* Sidebar Card 2: Live Metric Counter Preview */}
      <ExpandableCard
        title={sDict.sidebarCounterPreviewTitle}
        description={sDict.sidebarCounterPreviewDesc}
        icon={<Activity className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={true}
      >
        <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-[#6b081e]/20 border border-rose-200/60 dark:border-[#800020]/40 flex flex-col gap-3">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#800020] dark:text-[#ffb2b6] font-bold">
            {sDict.previewHomepageLabel}
          </span>

          <div
            className={cn(
              "p-4 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-sm flex flex-col gap-1",
              alignBoxClass
            )}
          >
            <span className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white font-geist tracking-tight">
              {prefix}
              {formattedVal}
              {suffix}
            </span>
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-sans">
              {label || (language === "en" ? "METRIC LABEL" : "LABEL METRIK")}
            </span>
            {hasDescriptionText && (
              <RichTextContent
                content={description}
                defaultAlign={activeAlign}
                hyphenatePlain={false}
                className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug w-full"
              />
            )}
            <span className="text-[10px] text-zinc-400 font-mono mt-1">
              {sDict.previewOrderBadge.replace("{order}", order.toString())}
            </span>
          </div>

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {sDict.previewAnimationNote}
          </p>
        </div>
      </ExpandableCard>

      {/* Sidebar Card 3: Checklist Kelengkapan */}
      <ExpandableCard
        title={sDict.sidebarChecklistTitle}
        description={sDict.sidebarChecklistDesc}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
        defaultExpanded={true}
      >
        <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
          <li className="flex items-center gap-1.5">
            <span className={label ? "text-emerald-500 font-bold" : "text-zinc-400"}>
              {label ? "✓" : "○"}
            </span>
            <span>{sDict.checkLabelDefined}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={!isNaN(numVal) ? "text-emerald-500 font-bold" : "text-zinc-400"}>
              {!isNaN(numVal) ? "✓" : "○"}
            </span>
            <span>{sDict.checkValueValid.replace("{val}", formattedVal)}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={
                hasDescriptionText
                  ? "text-emerald-500 font-bold"
                  : "text-zinc-400"
              }
            >
              {hasDescriptionText ? "✓" : "○"}
            </span>
            <span>{sDict.checkMethodologyLogged}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>{sDict.checkOrderRegistered.replace("{order}", order.toString())}</span>
          </li>
        </ul>
      </ExpandableCard>
    </div>
  );
}


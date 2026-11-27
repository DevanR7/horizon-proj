"use client";

import React from "react";
import { Star, Eye, CheckCircle2 } from "lucide-react";
import { ExpandableCard, Switch, TechIcon } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface SkillPublishingSidebarProps {
  isFeatured: boolean;
  setIsFeatured: (val: boolean) => void;
  name: string;
  category: string;
  proficiency: number;
  selectedIcon: string;
  customImageUrl: string;
  iconMode: "brand" | "upload";
  order: number;
  description: string;
}

export function SkillPublishingSidebar({
  isFeatured,
  setIsFeatured,
  name,
  category,
  proficiency,
  selectedIcon,
  customImageUrl,
  iconMode,
  order,
  description,
}: SkillPublishingSidebarProps) {
  const { t } = useLanguage();
  const sDict = t.admin.skills;

  return (
    <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
      {/* Sidebar Card 1: Status & Visibilitas Publik (Expandable + Switch) */}
      <ExpandableCard
        title={sDict.sidebarVisibilityTitle}
        description={sDict.sidebarVisibilityDesc}
        icon={<Star className="w-4 h-4 text-amber-500" />}
        defaultExpanded={true}
      >
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-3">
          <Switch
            checked={isFeatured}
            onChange={setIsFeatured}
            label={sDict.switchFeaturedLabel}
            description={sDict.switchFeaturedDesc}
            color="primary"
          />

          <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/60 dark:border-white/5">
            <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">
              {sDict.currentStatusLabel}
            </span>
            {isFeatured ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-geist">
                <Star className="w-3 h-3 fill-current" />
                {sDict.featuredBadge}
              </span>
            ) : (
              <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-geist">
                {sDict.standardBadge}
              </span>
            )}
          </div>
        </div>
      </ExpandableCard>

      {/* Sidebar Card 2: Live Ticker Ribbon Preview */}
      <ExpandableCard
        title={sDict.sidebarRibbonPreviewTitle}
        description={sDict.sidebarRibbonPreviewDesc}
        icon={<Eye className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={true}
      >
        <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-[#6b081e]/20 border border-rose-200/80 dark:border-[#800020]/40 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#800020] dark:text-[#ffb2b6] font-bold">
              {sDict.homepageRibbonNotice}
            </span>
            {isFeatured && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1">
                <Star className="w-2.5 h-2.5 fill-current" />
                Featured
              </span>
            )}
          </div>

          <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-sm">
            <div className="w-7 h-7 flex items-center justify-center shrink-0">
              <TechIcon
                name={iconMode === "brand" ? selectedIcon : undefined}
                imageUrl={iconMode === "upload" ? customImageUrl : undefined}
                className="w-5 h-5"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xs text-zinc-900 dark:text-white uppercase tracking-wider font-geist">
                {name || "NAMA TEKNOLOGI"}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-zinc-400 font-sans">
                  {category || sDict.categoryGeneral}
                </span>
                <span className="text-[9px] text-indigo-500 font-mono font-semibold">
                  • {proficiency}%
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {sDict.homepageRibbonSub}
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
            <span className={name ? "text-emerald-500 font-bold" : "text-zinc-400"}>
              {name ? "✓" : "○"}
            </span>
            <span>{sDict.checkNameFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={category ? "text-emerald-500 font-bold" : "text-zinc-400"}>
              {category ? "✓" : "○"}
            </span>
            <span>{sDict.checkCategoryFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={
                iconMode === "brand" || customImageUrl
                  ? "text-emerald-500 font-bold"
                  : "text-zinc-400"
              }
            >
              {iconMode === "brand" || customImageUrl ? "✓" : "○"}
            </span>
            <span>{sDict.checkIconConfigured}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={
                description && description.trim() !== "<p></p>" && description.trim() !== ""
                  ? "text-emerald-500 font-bold"
                  : "text-zinc-400"
              }
            >
              {description && description.trim() !== "<p></p>" && description.trim() !== ""
                ? "✓"
                : "○"}
            </span>
            <span>{sDict.checkNotesFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>{sDict.checkOrderRegistered.replace("{order}", String(order))}</span>
          </li>
        </ul>
      </ExpandableCard>
    </div>
  );
}


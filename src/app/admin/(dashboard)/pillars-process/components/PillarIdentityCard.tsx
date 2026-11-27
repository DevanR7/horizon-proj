"use client";

import React from "react";
import { Zap, Hash } from "lucide-react";
import {
  Input,
  CustomSelect,
  ExpandableCard,
} from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { pillarIconOptions, renderPillarOrStepIcon } from "./iconMap";

export const PILLAR_PRESETS = [
  {
    title: "Systems & Business Workflow Analysis",
    description: "<p>Dekomposisi proses bisnis kompleks menjadi alur kerja terstruktur (BPMN), perancangan relasi data efisien, dan eliminasi bottleneck operasional.</p>",
    specs: "Workflow Modeling, ERD & Data Architecture, Process Optimization",
    iconName: "Cpu",
  },
  {
    title: "Modern Web & Application Engineering",
    description: "<p>Pembangunan platform web responsif dan skalabel dengan arsitektur bersih, performa cepat, dan standar keamanan produksi teruji.</p>",
    specs: "Full-Stack Next.js & Laravel, Type-Safe Contracts, Sub-Second Speed",
    iconName: "Code",
  },
  {
    title: "Data-Driven Marketing & Growth Strategy",
    description: "<p>Perancangan funnel konversi, eksekusi iklan digital berbayar (Meta/Google), dan optimasi performa kampanye berbasis analitik nyata.</p>",
    specs: "Funnel Architecture, ROAS Optimization, Conversion Tracking",
    iconName: "Zap",
  },
  {
    title: "Creative Direction & Content Systems",
    description: "<p>Membangun identitas merek yang kohesif, desain antarmuka pengguna UI/UX interaktif, serta produksi materi kreatif berdaya pikat tinggi.</p>",
    specs: "UI/UX Design Systems, Visual Storytelling, Multimedia Production",
    iconName: "Layers",
  },
];

interface PillarIdentityCardProps {
  title: string;
  setTitle: (val: string) => void;
  iconName: string;
  setIconName: (val: string) => void;
  order: number;
  setOrder: (val: number) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
  handleApplyPreset: (preset: (typeof PILLAR_PRESETS)[0]) => void;
}

export function PillarIdentityCard({
  title,
  setTitle,
  iconName,
  setIconName,
  order,
  setOrder,
  errors,
  clearError,
  handleApplyPreset,
}: PillarIdentityCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <>
      {/* Card 1: Main Info & Presets */}
      <ExpandableCard
        title={sDict.cardPillarInfoTitle}
        description={sDict.cardPillarInfoDesc}
        defaultExpanded={true}
      >
        <div className="flex flex-col gap-5">
          {/* Preset Selector Chips */}
          <div>
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
              {sDict.presetFastStandard}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PILLAR_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="text-left p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 hover:bg-[#800020]/5 hover:border-[#800020]/30 transition-all group"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-white dark:bg-zinc-800 shadow-xs border border-zinc-200 dark:border-zinc-700">
                      {renderPillarOrStepIcon(p.iconName, "w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]")}
                    </span>
                    <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6]">
                      {p.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 line-clamp-1 pl-7">
                    {p.specs}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              {sDict.labelPillarTitle} <span className="text-rose-500">*</span>
            </label>
            <Input
              id="pillar-page-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError("title");
              }}
              placeholder={sDict.placeholderPillarTitle}
              error={errors.title}
            />
          </div>

          {/* Icon Selector */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              {sDict.labelVisualIcon}
            </label>
            <CustomSelect
              options={pillarIconOptions}
              value={iconName}
              onChange={setIconName}
              placeholder={sDict.placeholderIcon}
            />
          </div>
        </div>
      </ExpandableCard>

      {/* Card 2: Position & Order */}
      <ExpandableCard
        title={sDict.cardPillarGridTitle}
        description={sDict.cardPillarGridDesc}
        defaultExpanded={false}
      >
        <div className="max-w-xs">
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
            {sDict.labelOrder}
          </label>
          <Input
            type="number"
            min={0}
            value={order}
            onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
            placeholder="1"
          />
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {sDict.orderHelper}
          </p>
        </div>
      </ExpandableCard>
    </>
  );
}


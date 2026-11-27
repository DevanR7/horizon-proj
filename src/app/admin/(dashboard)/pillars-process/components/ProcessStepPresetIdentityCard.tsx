"use client";

import React from "react";
import { Zap } from "lucide-react";
import { Input, CustomSelect, ExpandableCard } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { stepIconOptions } from "./iconMap";
import { STEP_PRESETS } from "./presets";

interface ProcessStepPresetIdentityCardProps {
  stepNumber: string;
  setStepNumber: (val: string) => void;
  iconName: string;
  setIconName: (val: string) => void;
  order: number;
  setOrder: (val: number) => void;
  onApplyPreset: (preset: (typeof STEP_PRESETS)[0]) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function ProcessStepPresetIdentityCard({
  stepNumber,
  setStepNumber,
  iconName,
  setIconName,
  order,
  setOrder,
  onApplyPreset,
  errors,
  clearError,
}: ProcessStepPresetIdentityCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <ExpandableCard
      title={sDict.cardStepPresetTitle}
      description={sDict.cardStepPresetDesc}
      defaultExpanded={true}
    >
      <div className="flex flex-col gap-5">
        {/* Preset Selector Chips */}
        <div>
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
            {sDict.presetFastStep}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {STEP_PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onApplyPreset(p)}
                className="text-left p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 hover:bg-[#800020]/5 hover:border-[#800020]/30 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="p-1 rounded-lg bg-white dark:bg-zinc-800 shadow-xs border border-zinc-200 dark:border-zinc-700 font-mono text-[11px] font-bold text-[#800020] dark:text-[#ffb2b6]">
                    {p.stepNumber}
                  </span>
                  <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] line-clamp-1">
                    {p.title}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 line-clamp-1 pl-7">
                  {p.phase}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Number, Icon, Order Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              {sDict.labelStepNumber} <span className="text-rose-500">*</span>
            </label>
            <Input
              id="step-page-number"
              value={stepNumber}
              onChange={(e) => {
                setStepNumber(e.target.value);
                clearError("stepNumber");
              }}
              placeholder={sDict.placeholderStepNumber}
              error={errors.stepNumber}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              {sDict.labelStepIcon}
            </label>
            <CustomSelect
              options={stepIconOptions}
              value={iconName}
              onChange={setIconName}
              placeholder={sDict.placeholderIcon}
            />
          </div>

          <div>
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
          </div>
        </div>
      </div>
    </ExpandableCard>
  );
}


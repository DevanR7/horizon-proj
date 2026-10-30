"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import {
  Input,
  ExpandableCard,
  RichTextEditor,
} from "@/components/ui";
import { InlineAITranslateAssist } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

interface PillarNarrativeCardProps {
  description: string;
  setDescription: (val: string) => void;
  specs: string;
  setSpecs: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function PillarNarrativeCard({
  description,
  setDescription,
  specs,
  setSpecs,
  errors,
  clearError,
}: PillarNarrativeCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <ExpandableCard
      title={sDict.cardPillarDescTitle}
      description={sDict.cardPillarDescDesc}
      defaultExpanded={true}
    >
      <div className="flex flex-col gap-5">
        {/* Rich Text Editor for Description */}
        <div id="pillar-page-desc">
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {sDict.labelNarrativeDesc} <span className="text-rose-500">*</span>
            </label>
            <InlineAITranslateAssist
              value={description}
              onApply={(val) => {
                setDescription(val);
                clearError("description");
              }}
              fieldType="description"
            />
          </div>
          <RichTextEditor
            value={description}
            onChange={(val) => {
              setDescription(val);
              clearError("description");
            }}
            placeholder={sDict.placeholderNarrativeDesc}
            minHeight={170}
            headerAction={
              <InlineAITranslateAssist
                value={description}
                onApply={(val) => {
                  setDescription(val);
                  clearError("description");
                }}
                fieldType="description"
              />
            }
          />
          {errors.description && (
            <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.description}
            </p>
          )}
        </div>

        {/* Specs / Tags */}
        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
            {sDict.labelMainSpecs}
          </label>
          <Input
            value={specs}
            onChange={(e) => setSpecs(e.target.value)}
            placeholder={sDict.placeholderMainSpecs}
          />
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {sDict.specsFormatHelper}
          </p>
        </div>
      </div>
    </ExpandableCard>
  );
}


"use client";

import React from "react";
import { FileText, Info } from "lucide-react";
import { RichTextEditor, ExpandableCard } from "@/components/ui";
import { InlineAITranslateAssist } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

interface ExperienceNarrativeCardProps {
  description: string;
  setDescription: (val: string) => void;
  position: string;
}

export function ExperienceNarrativeCard({
  description,
  setDescription,
  position,
}: ExperienceNarrativeCardProps) {
  const { t } = useLanguage();

  return (
    <ExpandableCard
      title={t.admin.experience.tabDesc}
      description={t.admin.experience.tabDescDesc}
      icon={<FileText className="w-4 h-4 text-indigo-500" />}
      defaultExpanded={true}
    >
      <div className="flex flex-col gap-2">
        <RichTextEditor
          label={t.admin.experience.fieldDescription}
          name="description"
          value={description}
          onChange={setDescription}
          placeholder={t.admin.experience.fieldDescriptionPlaceholder}
          minHeight={160}
          allowDragResize={true}
          allowExpand={true}
          expandTitle={`${t.admin.experience.fieldDescription}: ${position || ""}`}
          headerAction={
            <InlineAITranslateAssist
              value={description}
              onApply={setDescription}
              fieldType="description"
            />
          }
          helperText={t.admin.experience.fieldDescriptionHelper}
        />

        <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/15 flex items-start gap-2 text-zinc-600 dark:text-zinc-400 text-xs">
          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <span>
            <strong>{t.admin.experience.tipTitle}</strong> {t.admin.experience.tipContent}
          </span>
        </div>
      </div>
    </ExpandableCard>
  );
}


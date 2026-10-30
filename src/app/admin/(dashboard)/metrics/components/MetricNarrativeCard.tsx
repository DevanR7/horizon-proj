"use client";

import React from "react";
import { FileText } from "lucide-react";
import { ExpandableCard, RichTextEditor } from "@/components/ui";
import { InlineAITranslateAssist } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";

interface MetricNarrativeCardProps {
  label: string;
  description: string;
  setDescription: (val: string) => void;
}

export function MetricNarrativeCard({
  label,
  description,
  setDescription,
}: MetricNarrativeCardProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.metrics;

  return (
    <ExpandableCard
      title={sDict.tabMethodology}
      description={sDict.tabMethodologyDesc}
      icon={<FileText className="w-4 h-4 text-indigo-500" />}
      defaultExpanded={true}
    >
      <div className="flex flex-col gap-2">
        <RichTextEditor
          label={sDict.methodologyLabel}
          name="description"
          value={description}
          onChange={setDescription}
          placeholder={sDict.methodologyPlaceholder}
          minHeight={180}
          allowDragResize={true}
          allowExpand={true}
          expandTitle={sDict.methodologyExpandTitle.replace(
            "{label}",
            label || (language === "en" ? "New Metric" : "Metrik Baru")
          )}
          headerAction={
            <InlineAITranslateAssist
              value={description}
              onApply={setDescription}
              fieldType="description"
            />
          }
          helperText={sDict.methodologyHelper}
        />
      </div>
    </ExpandableCard>
  );
}


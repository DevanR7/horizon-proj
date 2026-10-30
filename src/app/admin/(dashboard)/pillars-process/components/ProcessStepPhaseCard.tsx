"use client";

import React from "react";
import { Globe } from "lucide-react";
import { Input, TabSwitcher, ExpandableCard } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { FieldTranslateButton } from "./FieldTranslateButton";

interface ProcessStepPhaseCardProps {
  langTab: "en" | "id";
  setLangTab: (val: "en" | "id") => void;
  phase: string;
  setPhase: (val: string) => void;
  title: string;
  setTitle: (val: string) => void;
  phaseId: string;
  setPhaseId: (val: string) => void;
  titleId: string;
  setTitleId: (val: string) => void;
  activeTranslatingField: string | null;
  translateSingleField: (
    key: string,
    text: string,
    sourceLang: "en" | "id",
    setter: (val: string) => void,
    fieldType: any
  ) => void;
  debouncedTranslateField: (
    key: string,
    text: string,
    sourceLang: "en" | "id",
    setter: (val: string) => void,
    fieldType: any
  ) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function ProcessStepPhaseCard({
  langTab,
  setLangTab,
  phase,
  setPhase,
  title,
  setTitle,
  phaseId,
  setPhaseId,
  titleId,
  setTitleId,
  activeTranslatingField,
  translateSingleField,
  debouncedTranslateField,
  errors,
  clearError,
}: ProcessStepPhaseCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <ExpandableCard
      title={sDict.cardPhaseTitleTitle}
      description={sDict.cardPhaseTitleDesc}
      defaultExpanded={true}
    >
      <div className="flex flex-col gap-4">
        {/* Language Switcher */}
        <TabSwitcher<"en" | "id">
          activeTab={langTab}
          onChange={setLangTab}
          size="sm"
          tabs={[
            {
              id: "en",
              label: sDict.tabEnDefault,
              icon: <Globe className="w-3.5 h-3.5 text-sky-500" />,
            },
            {
              id: "id",
              label: sDict.tabIdBilingual,
              icon: <Globe className="w-3.5 h-3.5 text-emerald-500" />,
            },
          ]}
        />

        {langTab === "en" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {sDict.labelPhaseEn} <span className="text-rose-500">*</span>
                </label>
                <FieldTranslateButton
                  sourceLang="en"
                  isLoading={activeTranslatingField === "phase"}
                  onClick={() =>
                    translateSingleField("phase", phase, "en", setPhaseId, "phase")
                  }
                />
              </div>
              <Input
                id="step-page-phase"
                value={phase}
                onChange={(e) => {
                  const val = e.target.value;
                  setPhase(val);
                  clearError("phase");
                  debouncedTranslateField("phase", val, "en", setPhaseId, "phase");
                }}
                placeholder={sDict.placeholderPhaseEn}
                error={errors.phase}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {sDict.labelStepTitleEn} <span className="text-rose-500">*</span>
                </label>
                <FieldTranslateButton
                  sourceLang="en"
                  isLoading={activeTranslatingField === "title"}
                  onClick={() =>
                    translateSingleField("title", title, "en", setTitleId, "title")
                  }
                />
              </div>
              <Input
                id="step-page-title"
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  clearError("title");
                  debouncedTranslateField("title", val, "en", setTitleId, "title");
                }}
                placeholder={sDict.placeholderStepTitleEn}
                error={errors.title}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {sDict.labelPhaseId}
                </label>
                <FieldTranslateButton
                  sourceLang="id"
                  isLoading={activeTranslatingField === "phase"}
                  onClick={() =>
                    translateSingleField("phase", phaseId, "id", setPhase, "phase")
                  }
                />
              </div>
              <Input
                value={phaseId}
                onChange={(e) => {
                  const val = e.target.value;
                  setPhaseId(val);
                  debouncedTranslateField("phase", val, "id", setPhase, "phase");
                }}
                placeholder={sDict.placeholderPhaseId}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {sDict.labelStepTitleId}
                </label>
                <FieldTranslateButton
                  sourceLang="id"
                  isLoading={activeTranslatingField === "title"}
                  onClick={() =>
                    translateSingleField("title", titleId, "id", setTitle, "title")
                  }
                />
              </div>
              <Input
                value={titleId}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitleId(val);
                  debouncedTranslateField("title", val, "id", setTitle, "title");
                }}
                placeholder={sDict.placeholderStepTitleId}
              />
            </div>
          </div>
        )}
      </div>
    </ExpandableCard>
  );
}


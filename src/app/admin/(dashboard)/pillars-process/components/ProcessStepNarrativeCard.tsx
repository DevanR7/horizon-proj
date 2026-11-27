"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { RichTextEditor, ExpandableCard } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { FieldTranslateButton } from "./FieldTranslateButton";

interface ProcessStepNarrativeCardProps {
  langTab: "en" | "id";
  setLangTab: (val: "en" | "id") => void;
  description: string;
  setDescription: (val: string) => void;
  descriptionId: string;
  setDescriptionId: (val: string) => void;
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
    fieldType: any,
    delay?: number
  ) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function ProcessStepNarrativeCard({
  langTab,
  setLangTab,
  description,
  setDescription,
  descriptionId,
  setDescriptionId,
  activeTranslatingField,
  translateSingleField,
  debouncedTranslateField,
  errors,
  clearError,
}: ProcessStepNarrativeCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <ExpandableCard
      title={sDict.cardStepDescTitle}
      description={sDict.cardStepDescDesc}
      defaultExpanded={true}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-500">
              {langTab === "en" ? sDict.labelStepDescEn : sDict.labelStepDescId}
            </span>
            <FieldTranslateButton
              sourceLang={langTab}
              isLoading={activeTranslatingField === "description"}
              onClick={() => {
                if (langTab === "en") {
                  translateSingleField(
                    "description",
                    description,
                    "en",
                    setDescriptionId,
                    "description"
                  );
                } else {
                  translateSingleField(
                    "description",
                    descriptionId,
                    "id",
                    setDescription,
                    "description"
                  );
                }
              }}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                langTab === "en"
                  ? "bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border-rose-200/80 dark:border-[#800020]/40 font-semibold"
                  : "text-zinc-500 border-transparent hover:border-zinc-200 dark:hover:border-zinc-800"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLangTab("id")}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                langTab === "id"
                  ? "bg-rose-50/70 dark:bg-[#6b081e]/20 text-[#800020] dark:text-[#ffb2b6] border-rose-200/80 dark:border-[#800020]/40 font-semibold"
                  : "text-zinc-500 border-transparent hover:border-zinc-200 dark:hover:border-zinc-800"
              }`}
            >
              ID
            </button>
          </div>
        </div>

        {langTab === "en" ? (
          <div id="step-page-desc">
            <RichTextEditor
              value={description}
              onChange={(val) => {
                setDescription(val);
                clearError("description");
                debouncedTranslateField(
                  "description",
                  val,
                  "en",
                  setDescriptionId,
                  "description",
                  1000
                );
              }}
              placeholder={sDict.placeholderStepDescEn}
              minHeight={170}
            />
            {errors.description && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.description}
              </p>
            )}
          </div>
        ) : (
          <div>
            <RichTextEditor
              value={descriptionId}
              onChange={(val) => {
                setDescriptionId(val);
                debouncedTranslateField(
                  "description",
                  val,
                  "id",
                  setDescription,
                  "description",
                  1000
                );
              }}
              placeholder={sDict.placeholderStepDescId}
              minHeight={170}
            />
          </div>
        )}
      </div>
    </ExpandableCard>
  );
}


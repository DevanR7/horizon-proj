"use client";

import React from "react";
import { Input, ExpandableCard } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { FieldTranslateButton } from "./FieldTranslateButton";

interface ProcessStepDeliverablesCardProps {
  langTab: "en" | "id";
  deliverable: string;
  setDeliverable: (val: string) => void;
  deliverableId: string;
  setDeliverableId: (val: string) => void;
  tags: string;
  setTags: (val: string) => void;
  tagsId: string;
  setTagsId: (val: string) => void;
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
}

export function ProcessStepDeliverablesCard({
  langTab,
  deliverable,
  setDeliverable,
  deliverableId,
  setDeliverableId,
  tags,
  setTags,
  tagsId,
  setTagsId,
  activeTranslatingField,
  translateSingleField,
  debouncedTranslateField,
}: ProcessStepDeliverablesCardProps) {
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;

  return (
    <ExpandableCard
      title={sDict.cardStepDeliverableTitle}
      description={sDict.cardStepDeliverableDesc}
      defaultExpanded={false}
    >
      <div className="flex flex-col gap-4">
        {langTab === "en" ? (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {sDict.labelDeliverableEn}
                </label>
                <FieldTranslateButton
                  sourceLang="en"
                  isLoading={activeTranslatingField === "deliverable"}
                  onClick={() =>
                    translateSingleField(
                      "deliverable",
                      deliverable,
                      "en",
                      setDeliverableId,
                      "deliverable"
                    )
                  }
                />
              </div>
              <Input
                value={deliverable}
                onChange={(e) => {
                  const val = e.target.value;
                  setDeliverable(val);
                  debouncedTranslateField(
                    "deliverable",
                    val,
                    "en",
                    setDeliverableId,
                    "deliverable"
                  );
                }}
                placeholder={sDict.placeholderDeliverableEn}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {sDict.labelTagsEn}
                </label>
                <FieldTranslateButton
                  sourceLang="en"
                  isLoading={activeTranslatingField === "tags"}
                  onClick={() =>
                    translateSingleField("tags", tags, "en", setTagsId, "tags")
                  }
                />
              </div>
              <Input
                value={tags}
                onChange={(e) => {
                  const val = e.target.value;
                  setTags(val);
                  debouncedTranslateField("tags", val, "en", setTagsId, "tags");
                }}
                placeholder={sDict.placeholderTagsEn}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {sDict.labelDeliverableId}
                </label>
                <FieldTranslateButton
                  sourceLang="id"
                  isLoading={activeTranslatingField === "deliverable"}
                  onClick={() =>
                    translateSingleField(
                      "deliverable",
                      deliverableId,
                      "id",
                      setDeliverable,
                      "deliverable"
                    )
                  }
                />
              </div>
              <Input
                value={deliverableId}
                onChange={(e) => {
                  const val = e.target.value;
                  setDeliverableId(val);
                  debouncedTranslateField(
                    "deliverable",
                    val,
                    "id",
                    setDeliverable,
                    "deliverable"
                  );
                }}
                placeholder={sDict.placeholderDeliverableId}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {sDict.labelTagsId}
                </label>
                <FieldTranslateButton
                  sourceLang="id"
                  isLoading={activeTranslatingField === "tags"}
                  onClick={() =>
                    translateSingleField("tags", tagsId, "id", setTags, "tags")
                  }
                />
              </div>
              <Input
                value={tagsId}
                onChange={(e) => {
                  const val = e.target.value;
                  setTagsId(val);
                  debouncedTranslateField("tags", val, "id", setTags, "tags");
                }}
                placeholder={sDict.placeholderTagsId}
              />
            </div>
          </div>
        )}
      </div>
    </ExpandableCard>
  );
}


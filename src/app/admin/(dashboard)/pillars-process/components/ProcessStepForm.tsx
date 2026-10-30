"use client";

import React, { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, toast, ExpandableCard } from "@/components/ui";
import {
  AdminPageHeader,
  AdminFloatingBar,
  AdminBackButton,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { StepItem } from "../types";
import { STEP_PRESETS, parsePracticesData } from "./presets";
import { PracticesWorkflowEditor } from "./PracticesWorkflowEditor";
import { SmartTranslateToolbar } from "./SmartTranslateToolbar";
import { useSmartTranslate } from "../hooks/useSmartTranslate";
import { saveProcessStepAction } from "../actions";

// Modular Form Sub-Components
import { ProcessStepPresetIdentityCard } from "./ProcessStepPresetIdentityCard";
import { ProcessStepPhaseCard } from "./ProcessStepPhaseCard";
import { ProcessStepNarrativeCard } from "./ProcessStepNarrativeCard";
import { ProcessStepDeliverablesCard } from "./ProcessStepDeliverablesCard";
import { ProcessStepSidebar } from "./ProcessStepSidebar";

interface ProcessStepFormProps {
  initialData?: StepItem;
  isEdit?: boolean;
}

interface ProcessStepPageValidationForm {
  stepNumber: string;
  phase: string;
  title: string;
  description: string;
}

const processStepPageValidationSchema: FormValidationSchema<ProcessStepPageValidationForm> = {
  stepNumber: {
    required: "Nomor tahap wajib diisi",
    label: "Nomor Tahap",
    elementId: "step-page-number",
  },
  phase: {
    required: "Phase badge (EN) wajib diisi",
    label: "Phase Badge (EN)",
    tabId: "en",
    elementId: "step-page-phase",
  },
  title: {
    required: "Judul tahap (EN) wajib diisi",
    label: "Judul Tahap (EN)",
    tabId: "en",
    elementId: "step-page-title",
  },
  description: {
    required: "Deskripsi tahap (EN) wajib diisi",
    label: "Deskripsi Tahap (EN)",
    tabId: "en",
    elementId: "step-page-desc",
  },
};

export function ProcessStepForm({
  initialData,
  isEdit = false,
}: ProcessStepFormProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const sDict = t.admin.pillarsProcess;
  const [isPending, startTransition] = useTransition();

  // Language Tabs for Inputs and Preview
  const [langTab, setLangTab] = useState<"en" | "id">("en");
  const [previewTabLang, setPreviewTabLang] = useState<"en" | "id">("en");

  // English / Default fields
  const [stepNumber, setStepNumber] = useState(initialData?.stepNumber || "01");
  const [phase, setPhase] = useState(initialData?.phase || "");
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(
    initialData?.description || ""
  );
  const [deliverable, setDeliverable] = useState(
    initialData?.deliverable || ""
  );
  const [tags, setTags] = useState(initialData?.tags || "");

  // Indonesian fields
  const [phaseId, setPhaseId] = useState(initialData?.phaseId || "");
  const [titleId, setTitleId] = useState(initialData?.titleId || "");
  const [descriptionId, setDescriptionId] = useState(
    initialData?.descriptionId || ""
  );
  const [deliverableId, setDeliverableId] = useState(
    initialData?.deliverableId || ""
  );
  const [tagsId, setTagsId] = useState(initialData?.tagsId || "");

  // Config fields
  const [iconName, setIconName] = useState(initialData?.iconName || "Search");
  const [order, setOrder] = useState(initialData?.order ?? 1);
  const [previewType] = useState(
    initialData?.previewType || "practices"
  );
  const [previewData, setPreviewData] = useState(
    initialData?.previewData || ""
  );

  // Practices & Workflow state
  const initialPractices = parsePracticesData(initialData?.previewData);
  const [practiceCategory, setPracticeCategory] = useState(
    initialPractices.category
  );
  const [practiceCategoryId, setPracticeCategoryId] = useState(
    initialPractices.categoryId
  );
  const [practicesText, setPracticesText] = useState(
    initialPractices.practices.join("\n")
  );
  const [practicesTextId, setPracticesTextId] = useState(
    initialPractices.practicesId.join("\n")
  );
  const [milestone, setMilestone] = useState(initialPractices.milestone);
  const [milestoneId, setMilestoneId] = useState(initialPractices.milestoneId);
  const [isRawJsonMode, setIsRawJsonMode] = useState(false);

  // Smart Real-time Translation Hook
  const {
    autoTranslate,
    setAutoTranslate,
    isTranslating,
    activeTranslatingField,
    lastSyncedAt,
    sourceEngine,
    translateSingleField,
    debouncedTranslateField,
    translateAllFields,
  } = useSmartTranslate();

  const handleTranslateAllToId = () => {
    translateAllFields(
      [
        { key: "phase", text: phase, fieldType: "phase" },
        { key: "title", text: title, fieldType: "title" },
        { key: "description", text: description, fieldType: "description" },
        { key: "deliverable", text: deliverable, fieldType: "deliverable" },
        { key: "tags", text: tags, fieldType: "tags" },
        { key: "practiceCategory", text: practiceCategory, fieldType: "category" },
        { key: "practicesText", text: practicesText, fieldType: "practices" },
        { key: "milestone", text: milestone, fieldType: "milestone" },
      ],
      "en",
      (map) => {
        if (map.phase) setPhaseId(map.phase);
        if (map.title) setTitleId(map.title);
        if (map.description) setDescriptionId(map.description);
        if (map.deliverable) setDeliverableId(map.deliverable);
        if (map.tags) setTagsId(map.tags);
        if (map.practiceCategory) setPracticeCategoryId(map.practiceCategory);
        if (map.practicesText) setPracticesTextId(map.practicesText);
        if (map.milestone) setMilestoneId(map.milestone);
      }
    );
  };

  const handleTranslateAllToEn = () => {
    translateAllFields(
      [
        { key: "phase", text: phaseId, fieldType: "phase" },
        { key: "title", text: titleId, fieldType: "title" },
        { key: "description", text: descriptionId, fieldType: "description" },
        { key: "deliverable", text: deliverableId, fieldType: "deliverable" },
        { key: "tags", text: tagsId, fieldType: "tags" },
        { key: "practiceCategory", text: practiceCategoryId, fieldType: "category" },
        { key: "practicesText", text: practicesTextId, fieldType: "practices" },
        { key: "milestone", text: milestoneId, fieldType: "milestone" },
      ],
      "id",
      (map) => {
        if (map.phase) setPhase(map.phase);
        if (map.title) setTitle(map.title);
        if (map.description) setDescription(map.description);
        if (map.deliverable) setDeliverable(map.deliverable);
        if (map.tags) setTags(map.tags);
        if (map.practiceCategory) setPracticeCategory(map.practiceCategory);
        if (map.practicesText) setPracticesText(map.practicesText);
        if (map.milestone) setMilestone(map.milestone);
      }
    );
  };

  const hasEnContent = Boolean(
    phase.trim() ||
      title.trim() ||
      (description.trim() && description !== "<p></p>") ||
      deliverable.trim() ||
      tags.trim() ||
      practiceCategory.trim() ||
      practicesText.trim()
  );

  const hasIdContent = Boolean(
    phaseId.trim() ||
      titleId.trim() ||
      (descriptionId.trim() && descriptionId !== "<p></p>") ||
      deliverableId.trim() ||
      tagsId.trim() ||
      practiceCategoryId.trim() ||
      practicesTextId.trim()
  );

  const [hasChanges, setHasChanges] = useState(false);

  const { errors, errorList, validate, clearError } = useAdminFormValidation(
    processStepPageValidationSchema,
    {
      showToastOnInvalid: true,
      onTabSwitch: (tabId) => {
        if (tabId === "en" || tabId === "id") setLangTab(tabId);
      },
    }
  );

  useEffect(() => {
    if (initialData) {
      const changed =
        stepNumber !== (initialData.stepNumber || "01") ||
        phase !== (initialData.phase || "") ||
        title !== (initialData.title || "") ||
        description !== (initialData.description || "") ||
        deliverable !== (initialData.deliverable || "") ||
        tags !== (initialData.tags || "") ||
        phaseId !== (initialData.phaseId || "") ||
        titleId !== (initialData.titleId || "") ||
        descriptionId !== (initialData.descriptionId || "") ||
        deliverableId !== (initialData.deliverableId || "") ||
        tagsId !== (initialData.tagsId || "") ||
        iconName !== (initialData.iconName || "Search") ||
        order !== (initialData.order ?? 1) ||
        practiceCategory !== initialPractices.category ||
        practiceCategoryId !== initialPractices.categoryId ||
        practicesText !== initialPractices.practices.join("\n") ||
        practicesTextId !== initialPractices.practicesId.join("\n") ||
        milestone !== initialPractices.milestone ||
        milestoneId !== initialPractices.milestoneId ||
        previewData !== (initialData.previewData || "");
      setHasChanges(changed);
    } else {
      const filled = Boolean(
        phase.trim() ||
          title.trim() ||
          description.trim() ||
          deliverable.trim() ||
          tags.trim()
      );
      setHasChanges(filled);
    }
  }, [
    stepNumber,
    phase,
    title,
    description,
    deliverable,
    tags,
    phaseId,
    titleId,
    descriptionId,
    deliverableId,
    tagsId,
    iconName,
    order,
    practiceCategory,
    practiceCategoryId,
    practicesText,
    practicesTextId,
    milestone,
    milestoneId,
    previewData,
    initialData,
    initialPractices.category,
    initialPractices.categoryId,
    initialPractices.milestone,
    initialPractices.milestoneId,
    initialPractices.practices,
    initialPractices.practicesId,
  ]);

  // Apply preset
  const handleApplyPreset = (preset: (typeof STEP_PRESETS)[0]) => {
    setStepNumber(preset.stepNumber);
    setPhase(preset.phase);
    setPhaseId(preset.phaseId);
    setTitle(preset.title);
    setTitleId(preset.titleId);
    setDescription(preset.description);
    setDescriptionId(preset.descriptionId);
    setDeliverable(preset.deliverable);
    setDeliverableId(preset.deliverableId);
    setTags(preset.tags);
    setTagsId(preset.tagsId);
    setIconName(preset.iconName);
    setOrder(parseInt(preset.stepNumber, 10) || 1);

    const parsed = parsePracticesData(preset.previewData);
    setPracticeCategory(parsed.category);
    setPracticeCategoryId(parsed.categoryId);
    setPracticesText(parsed.practices.join("\n"));
    setPracticesTextId(parsed.practicesId.join("\n"));
    setMilestone(parsed.milestone);
    setMilestoneId(parsed.milestoneId);
    setPreviewData(preset.previewData);

    toast.success(sDict.toastPresetApplied.replace("{title}", preset.title));
  };

  const handleSave = () => {
    const isValid = validate({
      stepNumber,
      phase,
      title,
      description: description === "<p></p>" ? "" : description,
    });
    if (!isValid) return;

    startTransition(async () => {
      let finalPreviewData = previewData;
      if (!isRawJsonMode) {
        const pList = practicesText
          .split("\n")
          .map((l) => l.trim().replace(/^[-*•\d+.]\s*/, ""))
          .filter(Boolean);
        const pListId = practicesTextId
          .split("\n")
          .map((l) => l.trim().replace(/^[-*•\d+.]\s*/, ""))
          .filter(Boolean);

        const payloadObj: any = {};
        if (practiceCategory.trim()) payloadObj.category = practiceCategory.trim();
        if (practiceCategoryId.trim())
          payloadObj.categoryId = practiceCategoryId.trim();
        if (pList.length > 0) payloadObj.practices = pList;
        if (pListId.length > 0) payloadObj.practicesId = pListId;
        if (milestone.trim()) payloadObj.milestone = milestone.trim();
        if (milestoneId.trim()) payloadObj.milestoneId = milestoneId.trim();

        finalPreviewData =
          Object.keys(payloadObj).length > 0
            ? JSON.stringify(payloadObj, null, 2)
            : "";
      }

      const formData = new FormData();
      if (initialData?.id) {
        formData.set("id", initialData.id.toString());
      }
      formData.set("stepNumber", stepNumber.trim());
      formData.set("phase", phase.trim());
      formData.set("phaseId", phaseId.trim());
      formData.set("title", title.trim());
      formData.set("titleId", titleId.trim());
      formData.set("description", description.trim());
      formData.set("descriptionId", descriptionId.trim());
      formData.set("deliverable", deliverable.trim());
      formData.set("deliverableId", deliverableId.trim());
      formData.set("tags", tags.trim());
      formData.set("tagsId", tagsId.trim());
      formData.set("iconName", iconName);
      formData.set("order", order.toString());
      formData.set("previewType", previewType);
      formData.set("previewData", finalPreviewData);

      const res = await saveProcessStepAction(formData);
      if (res.success) {
        toast.success(
          isEdit ? sDict.toastStepUpdated : sDict.toastStepCreated
        );
        const targetId = res.id ?? initialData?.id;
        if (targetId) {
          router.push(`/admin/pillars-process/process/${targetId}`);
        } else {
          router.push("/admin/pillars-process");
        }
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastStepSaveFailed);
      }
    });
  };

  // Completion checklist items
  const checklist = [
    { label: sDict.checkStepNumberSet, done: Boolean(stepNumber.trim()) },
    { label: sDict.checkPhaseFilled, done: Boolean(phase.trim()) },
    { label: sDict.checkStepTitleFilled, done: title.trim().length > 3 },
    {
      label: sDict.checkDescComplete,
      done: description.trim().length > 20 && description !== "<p></p>",
    },
    { label: sDict.checkDeliverableFilled, done: deliverable.trim().length > 3 },
    {
      label: sDict.checkPracticesOutlined,
      done: practicesText.trim().length > 5,
    },
    { label: sDict.checkIdTranslationExists, done: Boolean(titleId.trim()) },
  ];
  const completedCount = checklist.filter((c) => c.done).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  // Dynamic preview props
  const currentPreviewPhase =
    previewTabLang === "id" ? phaseId || phase : phase;
  const currentPreviewTitle =
    previewTabLang === "id" ? titleId || title : title;
  const currentPreviewDesc =
    previewTabLang === "id" ? descriptionId || description : description;
  const currentPreviewTags = previewTabLang === "id" ? tagsId || tags : tags;
  const currentPreviewDeliverable =
    previewTabLang === "id" ? deliverableId || deliverable : deliverable;

  return (
    <div className="flex flex-col gap-6 font-sans pb-32">
      {/* 1. Header with Breadcrumb */}
      <div className="flex flex-col gap-2">
        <AdminBackButton
          href="/admin/pillars-process"
          label={sDict.breadcrumbBack}
        />

        <AdminPageHeader
          category={sDict.category}
          badgeText={isEdit ? sDict.editStepBadge : sDict.newStepBadge}
          title={
            isEdit
              ? sDict.editStepTitle.replace("{stepNumber}", stepNumber).replace("{title}", title || "")
              : sDict.newStepTitle
          }
          subtitle={sDict.stepFormSubtitle}
          actions={
            <div className="flex items-center gap-2.5">
              <Link href="/process" target="_blank">
                <Button variant="secondary" size="sm">
                  {sDict.viewProcess}
                </Button>
              </Link>
            </div>
          }
        />
      </div>

      <AdminFormAlert
        errors={errorList}
        onFieldClick={(_field, tabId) => {
          if (tabId === "en" || tabId === "id") setLangTab(tabId);
        }}
      />

      {/* 2. Main Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Cards */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card 1: Presets & Step Identity */}
          <ProcessStepPresetIdentityCard
            stepNumber={stepNumber}
            setStepNumber={setStepNumber}
            iconName={iconName}
            setIconName={setIconName}
            order={order}
            setOrder={setOrder}
            onApplyPreset={handleApplyPreset}
            errors={errors}
            clearError={clearError}
          />

          {/* Smart AI Translation Control Toolbar */}
          <SmartTranslateToolbar
            autoTranslate={autoTranslate}
            onAutoTranslateChange={setAutoTranslate}
            isTranslating={isTranslating}
            activeTranslatingField={activeTranslatingField}
            lastSyncedAt={lastSyncedAt}
            sourceEngine={sourceEngine}
            onTranslateAllToId={handleTranslateAllToId}
            onTranslateAllToEn={handleTranslateAllToEn}
            hasEnContent={hasEnContent}
            hasIdContent={hasIdContent}
          />

          {/* Card 2: Phase & Title (Bilingual) */}
          <ProcessStepPhaseCard
            langTab={langTab}
            setLangTab={setLangTab}
            phase={phase}
            setPhase={setPhase}
            title={title}
            setTitle={setTitle}
            phaseId={phaseId}
            setPhaseId={setPhaseId}
            titleId={titleId}
            setTitleId={setTitleId}
            activeTranslatingField={activeTranslatingField}
            translateSingleField={translateSingleField}
            debouncedTranslateField={debouncedTranslateField}
            errors={errors}
            clearError={clearError}
          />

          {/* Card 3: Narrative Description (Bilingual RichTextEditor) */}
          <ProcessStepNarrativeCard
            langTab={langTab}
            setLangTab={setLangTab}
            description={description}
            setDescription={setDescription}
            descriptionId={descriptionId}
            setDescriptionId={setDescriptionId}
            activeTranslatingField={activeTranslatingField}
            translateSingleField={translateSingleField}
            debouncedTranslateField={debouncedTranslateField}
            errors={errors}
            clearError={clearError}
          />

          {/* Card 4: Deliverables & Tags */}
          <ProcessStepDeliverablesCard
            langTab={langTab}
            deliverable={deliverable}
            setDeliverable={setDeliverable}
            deliverableId={deliverableId}
            setDeliverableId={setDeliverableId}
            tags={tags}
            setTags={setTags}
            tagsId={tagsId}
            setTagsId={setTagsId}
            activeTranslatingField={activeTranslatingField}
            translateSingleField={translateSingleField}
            debouncedTranslateField={debouncedTranslateField}
          />

          {/* Card 5: Engineering Practices & Workflow Editor */}
          <ExpandableCard
            title={sDict.cardPracticesWorkflowTitle}
            description={sDict.cardPracticesWorkflowDesc}
            defaultExpanded={true}
          >
            <PracticesWorkflowEditor
              langTab={langTab}
              isRawJsonMode={isRawJsonMode}
              setIsRawJsonMode={setIsRawJsonMode}
              practiceCategory={practiceCategory}
              setPracticeCategory={setPracticeCategory}
              practiceCategoryId={practiceCategoryId}
              setPracticeCategoryId={setPracticeCategoryId}
              practicesText={practicesText}
              setPracticesText={setPracticesText}
              practicesTextId={practicesTextId}
              setPracticesTextId={setPracticesTextId}
              milestone={milestone}
              setMilestone={setMilestone}
              milestoneId={milestoneId}
              setMilestoneId={setMilestoneId}
              previewData={previewData}
              setPreviewData={setPreviewData}
              onTranslateField={(fieldKey, text, sourceLang) => {
                if (fieldKey === "practiceCategory") {
                  translateSingleField(
                    "practiceCategory",
                    text,
                    sourceLang,
                    sourceLang === "en" ? setPracticeCategoryId : setPracticeCategory,
                    "category"
                  );
                } else if (fieldKey === "milestone") {
                  translateSingleField(
                    "milestone",
                    text,
                    sourceLang,
                    sourceLang === "en" ? setMilestoneId : setMilestone,
                    "milestone"
                  );
                } else if (fieldKey === "practicesText") {
                  translateSingleField(
                    "practicesText",
                    text,
                    sourceLang,
                    sourceLang === "en" ? setPracticesTextId : setPracticesText,
                    "practices"
                  );
                }
              }}
              isTranslatingField={(fieldKey) => activeTranslatingField === fieldKey}
              onDebouncedTranslate={(fieldKey, text, sourceLang) => {
                if (fieldKey === "practiceCategory") {
                  debouncedTranslateField(
                    "practiceCategory",
                    text,
                    sourceLang,
                    sourceLang === "en" ? setPracticeCategoryId : setPracticeCategory,
                    "category"
                  );
                } else if (fieldKey === "milestone") {
                  debouncedTranslateField(
                    "milestone",
                    text,
                    sourceLang,
                    sourceLang === "en" ? setMilestoneId : setMilestone,
                    "milestone"
                  );
                } else if (fieldKey === "practicesText") {
                  debouncedTranslateField(
                    "practicesText",
                    text,
                    sourceLang,
                    sourceLang === "en" ? setPracticesTextId : setPracticesText,
                    "practices",
                    900
                  );
                }
              }}
            />
          </ExpandableCard>
        </div>

        {/* Right Column: Live Preview & Completion Checklist */}
        <ProcessStepSidebar
          previewTabLang={previewTabLang}
          setPreviewTabLang={setPreviewTabLang}
          stepNumber={stepNumber}
          iconName={iconName}
          currentPreviewPhase={currentPreviewPhase}
          currentPreviewTitle={currentPreviewTitle}
          currentPreviewDesc={currentPreviewDesc}
          currentPreviewTags={currentPreviewTags}
          currentPreviewDeliverable={currentPreviewDeliverable}
          practiceCategory={practiceCategory}
          practiceCategoryId={practiceCategoryId}
          practicesText={practicesText}
          practicesTextId={practicesTextId}
          milestone={milestone}
          milestoneId={milestoneId}
          progressPercent={progressPercent}
          checklist={checklist}
        />
      </div>

      {/* 3. Pinned Admin Floating Bar */}
      <AdminFloatingBar
        isLoading={isPending}
        status={hasChanges ? "changed" : "idle"}
        message={
          isEdit
            ? sDict.floatingStepEdit.replace("{stepNumber}", stepNumber).replace("{title}", title || "")
            : sDict.floatingStepNew
        }
        description={sDict.floatingSaveHint}
        onSave={handleSave}
        onCancel={() => router.push("/admin/pillars-process")}
        saveLabel={isEdit ? sDict.btnUpdateStep : sDict.btnSaveStep}
        cancelLabel={sDict.btnCancel}
      />
    </div>
  );
}

export default ProcessStepForm;

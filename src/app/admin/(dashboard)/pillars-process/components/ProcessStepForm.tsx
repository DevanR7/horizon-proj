"use client";

import React, { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Workflow,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  Hash,
  Globe,
  Tag,
  Milestone,
  FileText,
  Info,
  ArrowLeft,
} from "lucide-react";
import {
  Button,
  Input,
  CustomSelect,
  toast,
  ExpandableCard,
  RichTextEditor,
} from "@/components/ui";
import {
  AdminPageHeader,
  AdminFloatingBar,
  TabSwitcher,
  AdminBackButton,
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { StepItem } from "../types";
import { stepIconOptions, renderPillarOrStepIcon } from "./iconMap";
import { STEP_PRESETS, parsePracticesData } from "./presets";
import { PracticesWorkflowEditor } from "./PracticesWorkflowEditor";
import { ProcessStepPreviewCard } from "./ProcessStepPreviewCard";
import { SmartTranslateToolbar } from "./SmartTranslateToolbar";
import { FieldTranslateButton } from "./FieldTranslateButton";
import { useSmartTranslate } from "../hooks/useSmartTranslate";
import { saveProcessStepAction } from "../actions";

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
  const [previewType, setPreviewType] = useState(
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
        milestoneId !== initialPractices.milestoneId;
      setHasChanges(changed);
    } else {
      const changed =
        Boolean(title) ||
        Boolean(description) ||
        Boolean(phase) ||
        iconName !== "Search" ||
        order !== 1 ||
        Boolean(practicesText);
      setHasChanges(changed);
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
    initialData,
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

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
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
    isRawJsonMode,
    previewData,
  ]);

  const handleSave = () => {
    const isValid = validate({
      stepNumber,
      phase,
      title,
      description: description === "<p></p>" ? "" : description,
    });
    if (!isValid) return;

    startTransition(async () => {
      // Compose previewData payload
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
          <ExpandableCard
            title={sDict.cardStepPresetTitle}
            description={sDict.cardStepPresetDesc}
            defaultExpanded={true}
          >
            <div className="flex flex-col gap-5">
              {/* Preset Selector Chips */}
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                  {sDict.presetFastStep}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {STEP_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyPreset(p)}
                      className="text-left p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 hover:bg-purple-500/5 hover:border-purple-500/30 transition-all group"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="p-1 rounded-lg bg-white dark:bg-zinc-800 shadow-xs border border-zinc-200 dark:border-zinc-700 font-mono text-[11px] font-bold text-purple-600 dark:text-purple-400">
                          {p.stepNumber}
                        </span>
                        <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 line-clamp-1">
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
                    onChange={(e) =>
                      setOrder(parseInt(e.target.value, 10) || 0)
                    }
                    placeholder="1"
                  />
                </div>
              </div>
            </div>
          </ExpandableCard>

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

          {/* Card 3: Narrative Description (Bilingual RichTextEditor) */}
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
                    className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                      langTab === "en"
                        ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 font-semibold"
                        : "text-zinc-500 border-transparent hover:border-zinc-200 dark:hover:border-zinc-800"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLangTab("id")}
                    className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                      langTab === "id"
                        ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20 font-semibold"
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

          {/* Card 4: Deliverables & Tags */}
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
        <div className="lg:col-span-4 flex flex-col gap-6 sticky top-6">
          {/* Live Preview Card */}
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-5">
            <ProcessStepPreviewCard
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
            />
          </div>

          {/* Checklist Kelengkapan */}
          <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-sm overflow-hidden p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-200/80 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                {sDict.dataCompletenessTitle}
              </div>
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                {progressPercent}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden mb-4">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Checklist items */}
            <div className="space-y-2">
              {checklist.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                      item.done
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    {item.done ? "✓" : "○"}
                  </span>
                  <span
                    className={
                      item.done
                        ? "text-zinc-700 dark:text-zinc-200"
                        : "text-zinc-400 dark:text-zinc-500"
                    }
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Tips card */}
          <div className="rounded-2xl bg-sky-500/5 dark:bg-sky-900/10 border border-sky-500/20 p-4 flex gap-3 text-xs text-sky-900 dark:text-sky-200">
            <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong>{sDict.tipStepTitle}</strong> {sDict.tipStepDesc}
            </div>
          </div>
        </div>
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

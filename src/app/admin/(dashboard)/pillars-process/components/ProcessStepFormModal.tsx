"use client";

import React, { useState, useEffect } from "react";
import {
  Hash,
  Milestone,
  Layers,
  FileText,
  CheckCircle2,
  Sparkles,
  Globe,
  Tag,
} from "lucide-react";
import {
  Modal,
  Button,
  Input,
  Textarea,
  CustomSelect,
} from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { StepItem } from "../types";
import { stepIconOptions } from "./iconMap";
import { STEP_PRESETS, parsePracticesData } from "./presets";
import { PracticesWorkflowEditor } from "./PracticesWorkflowEditor";
import { ProcessStepPreviewCard } from "./ProcessStepPreviewCard";

interface ProcessStepFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingStep: StepItem | null;
  isPending: boolean;
  onSubmit: (formData: FormData) => void;
}

interface ProcessStepModalValidationForm {
  stepNumber: string;
  phase: string;
  title: string;
  description: string;
}

const processStepModalValidationSchema: FormValidationSchema<ProcessStepModalValidationForm> = {
  stepNumber: {
    required: "Nomor tahap wajib diisi",
    label: "Nomor Tahap",
    elementId: "step-modal-number",
  },
  phase: {
    required: "Phase badge (EN) wajib diisi",
    label: "Phase Badge (EN)",
    tabId: "en",
    elementId: "step-modal-phase",
  },
  title: {
    required: "Judul tahap (EN) wajib diisi",
    label: "Judul Tahap (EN)",
    tabId: "en",
    elementId: "step-modal-title",
  },
  description: {
    required: "Deskripsi tahap (EN) wajib diisi",
    label: "Deskripsi Tahap (EN)",
    tabId: "en",
    elementId: "step-modal-desc",
  },
};

export function ProcessStepFormModal({
  isOpen,
  onClose,
  editingStep,
  isPending,
  onSubmit,
}: ProcessStepFormModalProps) {
  const [langTab, setLangTab] = useState<"en" | "id">("en");
  const [previewTabLang, setPreviewTabLang] = useState<"en" | "id">("en");

  // English / Default fields
  const [stepNumber, setStepNumber] = useState("01");
  const [phase, setPhase] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deliverable, setDeliverable] = useState("");
  const [tags, setTags] = useState("");

  // Indonesian fields
  const [phaseId, setPhaseId] = useState("");
  const [titleId, setTitleId] = useState("");
  const [descriptionId, setDescriptionId] = useState("");
  const [deliverableId, setDeliverableId] = useState("");
  const [tagsId, setTagsId] = useState("");

  // Config & Preview fields
  const [iconName, setIconName] = useState("Search");
  const [order, setOrder] = useState(1);
  const [previewType, setPreviewType] = useState("practices");
  const [previewData, setPreviewData] = useState("");

  // Engineering Practices & Workflow
  const [practiceCategory, setPracticeCategory] = useState("");
  const [practiceCategoryId, setPracticeCategoryId] = useState("");
  const [practicesText, setPracticesText] = useState("");
  const [practicesTextId, setPracticesTextId] = useState("");
  const [milestone, setMilestone] = useState("");
  const [milestoneId, setMilestoneId] = useState("");
  const [isRawJsonMode, setIsRawJsonMode] = useState(false);

  const { errors, errorList, validate, clearError, clearAllErrors } =
    useAdminFormValidation(processStepModalValidationSchema, {
      showToastOnInvalid: true,
      onTabSwitch: (tabId) => {
        if (tabId === "en" || tabId === "id") setLangTab(tabId);
      },
    });

  useEffect(() => {
    clearAllErrors();
    if (editingStep) {
      setStepNumber(editingStep.stepNumber || "01");
      setPhase(editingStep.phase || "");
      setTitle(editingStep.title || "");
      setDescription(editingStep.description || "");
      setDeliverable(editingStep.deliverable || "");
      setTags(editingStep.tags || "");

      setPhaseId(editingStep.phaseId || "");
      setTitleId(editingStep.titleId || "");
      setDescriptionId(editingStep.descriptionId || "");
      setDeliverableId(editingStep.deliverableId || "");
      setTagsId(editingStep.tagsId || "");

      setIconName(editingStep.iconName || "Search");
      setOrder(editingStep.order ?? 1);
      setPreviewType(editingStep.previewType || "practices");
      setPreviewData(editingStep.previewData || "");

      const parsed = parsePracticesData(editingStep.previewData);
      setPracticeCategory(parsed.category);
      setPracticeCategoryId(parsed.categoryId);
      setPracticesText(parsed.practices.join("\n"));
      setPracticesTextId(parsed.practicesId.join("\n"));
      setMilestone(parsed.milestone);
      setMilestoneId(parsed.milestoneId);
    } else {
      setStepNumber("01");
      setPhase("");
      setTitle("");
      setDescription("");
      setDeliverable("");
      setTags("");

      setPhaseId("");
      setTitleId("");
      setDescriptionId("");
      setDeliverableId("");
      setTagsId("");

      setIconName("Search");
      setOrder(1);
      setPreviewType("practices");
      setPreviewData("");

      setPracticeCategory("");
      setPracticeCategoryId("");
      setPracticesText("");
      setPracticesTextId("");
      setMilestone("");
      setMilestoneId("");
      setIsRawJsonMode(false);
    }
  }, [editingStep, isOpen]);

  const handleApplyPreset = (preset: (typeof STEP_PRESETS)[0]) => {
    setStepNumber(preset.stepNumber);
    setPhase(preset.phase);
    setTitle(preset.title);
    setDescription(preset.description);
    setDeliverable(preset.deliverable);
    setTags(preset.tags);

    setPhaseId(preset.phaseId);
    setTitleId(preset.titleId);
    setDescriptionId(preset.descriptionId);
    setDeliverableId(preset.deliverableId);
    setTagsId(preset.tagsId);

    setIconName(preset.iconName);
    setPreviewType(preset.previewType);
    setPreviewData(preset.previewData);

    const parsed = parsePracticesData(preset.previewData);
    setPracticeCategory(parsed.category);
    setPracticeCategoryId(parsed.categoryId);
    setPracticesText(parsed.practices.join("\n"));
    setPracticesTextId(parsed.practicesId.join("\n"));
    setMilestone(parsed.milestone);
    setMilestoneId(parsed.milestoneId);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({ stepNumber, phase, title, description });
    if (!isValid) return;

    const formData = new FormData();
    if (editingStep) {
      formData.set("id", editingStep.id.toString());
    }
    formData.set("stepNumber", stepNumber);
    formData.set("phase", phase);
    formData.set("title", title);
    formData.set("description", description);
    formData.set("deliverable", deliverable);
    formData.set("tags", tags);

    formData.set("phaseId", phaseId);
    formData.set("titleId", titleId);
    formData.set("descriptionId", descriptionId);
    formData.set("deliverableId", deliverableId);
    formData.set("tagsId", tagsId);

    formData.set("iconName", iconName);
    formData.set("previewType", "practices");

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

      finalPreviewData = JSON.stringify(
        {
          category: practiceCategory.trim() || undefined,
          categoryId: practiceCategoryId.trim() || undefined,
          practices: pList,
          practicesId: pListId.length > 0 ? pListId : undefined,
          milestone: milestone.trim() || undefined,
          milestoneId: milestoneId.trim() || undefined,
        },
        null,
        2
      );
    }
    formData.set("previewData", finalPreviewData);
    formData.set("order", order.toString());

    onSubmit(formData);
  };

  const currentPreviewTitle =
    previewTabLang === "id" && titleId ? titleId : title || "Scoping & System Architecture";
  const currentPreviewPhase =
    previewTabLang === "id" && phaseId ? phaseId : phase || "PHASE I: SCOPING & ARCHITECTURE";
  const currentPreviewDesc =
    previewTabLang === "id" && descriptionId
      ? descriptionId
      : description || "Deskripsi tahapan metodologi akan ditampilkan secara detail di sini.";
  const currentPreviewDeliverable =
    previewTabLang === "id" && deliverableId
      ? deliverableId
      : deliverable || "System Blueprint & Database Schema";
  const currentPreviewTags = previewTabLang === "id" && tagsId ? tagsId : tags;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingStep ? "Edit Tahapan Metodologi" : "Tambah Tahapan Rekayasa Baru"}
      description="Tahapan ini dikelola via CMS dan ditampilkan di alur interaktif halaman publik /process dengan dukungan multibahasa (EN & ID)."
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 text-xs font-sans">
        <AdminFormAlert
          errors={errorList}
          onFieldClick={(_field, tabId) => {
            if (tabId === "en" || tabId === "id") setLangTab(tabId);
          }}
        />
        {/* Presets (Quick Setup) */}
        {!editingStep && (
          <div className="p-3.5 rounded-xl bg-purple-500/5 border border-purple-500/20 space-y-2">
            <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-semibold font-geist text-[11px]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gunakan Templat Siklus Rekayasa Modern:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STEP_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 text-[11px] font-geist transition-colors cursor-pointer"
                >
                  {p.stepNumber} &bull; {p.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Top Control Bar: Step Number, Urutan, Ikon */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-zinc-800">
          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Nomor Tahap <span className="text-rose-500">*</span>
            </label>
            <Input
              id="step-modal-number"
              value={stepNumber}
              onChange={(e) => {
                setStepNumber(e.target.value);
                clearError("stepNumber");
              }}
              error={errors.stepNumber}
              leftIcon={<Hash className="w-4 h-4 text-purple-500" />}
              required
              placeholder="01"
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Urutan Posisi (Order)
            </label>
            <Input
              type="number"
              value={order.toString()}
              onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
              leftIcon={<Hash className="w-4 h-4 text-zinc-400" />}
            />
          </div>

          <div>
            <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
              Ikon Tahap
            </label>
            <CustomSelect
              options={stepIconOptions}
              value={iconName}
              onChange={setIconName}
            />
          </div>
        </div>

        {/* Language Tabs Selector */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            <Globe className="w-4 h-4 text-purple-500" />
            <span>Konten Multibahasa (Bilingual CMS):</span>
          </div>

          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setLangTab("en")}
              className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all ${
                langTab === "en"
                  ? "bg-white dark:bg-zinc-900 text-purple-600 dark:text-purple-400 shadow-xs font-semibold"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              🇺🇸 English (Default)
            </button>
            <button
              type="button"
              onClick={() => setLangTab("id")}
              className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all ${
                langTab === "id"
                  ? "bg-white dark:bg-zinc-900 text-purple-600 dark:text-purple-400 shadow-xs font-semibold"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              🇮🇩 Bahasa Indonesia
            </button>
          </div>
        </div>

        {/* Tab 1: English Content */}
        {langTab === "en" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                  Phase Badge (EN) <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="step-modal-phase"
                  value={phase}
                  onChange={(e) => {
                    setPhase(e.target.value);
                    clearError("phase");
                  }}
                  error={errors.phase}
                  leftIcon={<Milestone className="w-4 h-4 text-sky-500" />}
                  required
                  placeholder="e.g. PHASE I: SCOPING & ARCHITECTURE"
                />
              </div>

              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                  Title (EN) <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="step-modal-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    clearError("title");
                  }}
                  error={errors.title}
                  leftIcon={<Layers className="w-4 h-4 text-blue-500" />}
                  required
                  placeholder="e.g. Scoping & System Architecture"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                Description (EN) <span className="text-rose-500">*</span>
              </label>
              <Textarea
                id="step-modal-desc"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearError("description");
                }}
                error={errors.description}
                leftIcon={<FileText className="w-4 h-4 text-emerald-500" />}
                required
                rows={3}
                placeholder="Detailed technical description in English..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                  Deliverable Artifact (EN)
                </label>
                <Input
                  value={deliverable}
                  onChange={(e) => setDeliverable(e.target.value)}
                  leftIcon={<CheckCircle2 className="w-4 h-4 text-amber-500" />}
                  placeholder="e.g. System Blueprint & Database Schema"
                />
              </div>

              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                  Micro-tags Metodologi / Tooling (Koma Terpisah)
                </label>
                <Input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  leftIcon={<Tag className="w-4 h-4 text-purple-500" />}
                  placeholder="e.g. ERD & Indexing, System Architecture, Tech Spec"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Indonesian Content */}
        {langTab === "id" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                  Badge Fase (ID)
                </label>
                <Input
                  value={phaseId}
                  onChange={(e) => setPhaseId(e.target.value)}
                  leftIcon={<Milestone className="w-4 h-4 text-sky-500" />}
                  placeholder="Contoh: FASE I: SCOPING & ARCHITECTURE"
                />
              </div>

              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                  Judul Tahapan (ID)
                </label>
                <Input
                  value={titleId}
                  onChange={(e) => setTitleId(e.target.value)}
                  leftIcon={<Layers className="w-4 h-4 text-blue-500" />}
                  placeholder="Contoh: Analisis Kebutuhan & Desain Sistem"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                Deskripsi Tahapan (ID)
              </label>
              <Textarea
                value={descriptionId}
                onChange={(e) => setDescriptionId(e.target.value)}
                leftIcon={<FileText className="w-4 h-4 text-emerald-500" />}
                rows={3}
                placeholder="Mendefinisikan spesifikasi kebutuhan bisnis, arsitektur teknis, dan skema database..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                  Hasil Luaran Deliverable (ID)
                </label>
                <Input
                  value={deliverableId}
                  onChange={(e) => setDeliverableId(e.target.value)}
                  leftIcon={<CheckCircle2 className="w-4 h-4 text-amber-500" />}
                  placeholder="Contoh: Cetak Biru Sistem & Skema Database"
                />
              </div>

              <div>
                <label className="block text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
                  Micro-tags Metodologi / Tooling (ID)
                </label>
                <Input
                  value={tagsId}
                  onChange={(e) => setTagsId(e.target.value)}
                  leftIcon={<Tag className="w-4 h-4 text-purple-500" />}
                  placeholder="Contoh: ERD & Indexing, Arsitektur Sistem, Spesifikasi Teknis"
                />
              </div>
            </div>
          </div>
        )}

        {/* Section 4: Engineering Practices & Execution Workflow Builder */}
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
        />

        {/* Live Preview Card */}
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

        {/* Actions Footer */}
        <div className="mt-2 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isPending}
          >
            {editingStep ? "Simpan Perubahan CMS" : "Terbitkan Tahapan Baru"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
